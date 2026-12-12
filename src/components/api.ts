// Browser-side caller for the two server routes. Provider keys never reach this file.
// Failures come back as values with distinct kinds so each gets its own recovery text.

export type ApiFailure = {
  ok: false;
  kind: "invalid" | "unavailable" | "timeout" | "network" | "cancelled";
  message: string;
};

export type ApiResult<T> = { ok: true; data: T } | ApiFailure;

const fallback: Record<ApiFailure["kind"], string> = {
  invalid: "That request could not be read. Check the details and try again.",
  unavailable: "This service is unavailable right now.",
  timeout: "This took too long and was stopped.",
  network: "The request did not reach the server.",
  cancelled: "The request was replaced by a newer one.",
};

function kindFor(status: number): ApiFailure["kind"] {
  if (status === 400) return "invalid";
  if (status === 504) return "timeout";
  return "unavailable";
}

function messageFrom(body: unknown): string | null {
  if (typeof body === "object" && body !== null && "message" in body) {
    const { message } = body as { message: unknown };
    if (typeof message === "string" && message.trim() !== "") return message;
  }
  return null;
}

type PostOptions<T> = {
  // Validator from the shared contract. Return null to reject the response.
  validate: (raw: unknown) => T | null;
  timeoutMs: number;
  // Abort from the caller when a newer request or a reset replaces this one.
  signal?: AbortSignal;
};

export async function postJson<T>(path: string, body: unknown, options: PostOptions<T>): Promise<ApiResult<T>> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, options.timeoutMs);
  const forward = () => controller.abort();
  options.signal?.addEventListener("abort", forward, { once: true });
  if (options.signal?.aborted) controller.abort();

  const fail = (kind: ApiFailure["kind"], message?: string | null): ApiFailure => ({
    ok: false,
    kind,
    message: message ?? fallback[kind],
  });

  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    let parsed: unknown = null;
    try {
      parsed = await response.json();
    } catch {
      parsed = null;
    }

    if (!response.ok) return fail(kindFor(response.status), messageFrom(parsed));

    const data = options.validate(parsed);
    return data === null ? fail("unavailable", "The reply was not in the expected form.") : { ok: true, data };
  } catch {
    if (timedOut) return fail("timeout");
    if (controller.signal.aborted) return fail("cancelled");
    return fail("network");
  } finally {
    window.clearTimeout(timer);
    options.signal?.removeEventListener("abort", forward);
  }
}
