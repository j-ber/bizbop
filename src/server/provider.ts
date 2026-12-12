import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";

export class Unavailable extends Error {}

export function requireClaude() {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  const model = process.env.ANTHROPIC_MODEL?.trim();
  if (!apiKey || !model) throw new Unavailable("Claude is unavailable. Use manual entry.");
  return { apiKey, model };
}

export async function structured<T extends z.ZodType>(
  schema: T, system: string, data: unknown, signal: AbortSignal,
): Promise<z.output<T>> {
  const { apiKey, model } = requireClaude();
  const client = new Anthropic({ apiKey, maxRetries: 0 });
  const message = await client.messages.parse({
    model, max_tokens: 1200, system,
    messages: [{ role: "user", content: JSON.stringify(data) }],
    output_config: { format: zodOutputFormat(schema) },
  }, { signal });
  if (message.stop_reason !== "end_turn" || !message.parsed_output) {
    throw new Unavailable("Claude could not complete the request. Review manually.");
  }
  return schema.parse(message.parsed_output);
}

export function route<T extends z.ZodType>(schema: T, ms: number,
  run: (input: z.output<T>, signal: AbortSignal) => Promise<unknown>) {
  return async function POST(req: Request) {
    const fail = (status: number, error: string, message: string) =>
      Response.json({ error, message }, { status });
    const invalid = () => fail(400, "invalid", "Check the request details.");
    if (Number(req.headers.get("content-length")) > 32768) return invalid();
    const raw = await req.text().catch(() => "");
    if (!raw || raw.length > 32768) return invalid();
    let body: unknown;
    try { body = JSON.parse(raw); } catch { return invalid(); }
    const parsed = schema.safeParse(body);
    if (!parsed.success) return invalid();
    const signal = AbortSignal.any([req.signal, AbortSignal.timeout(ms)]);
    try {
      return Response.json(await run(parsed.data, signal), { headers: { "Cache-Control": "no-store" } });
    } catch (e) {
      if (signal.aborted) return fail(504, "timeout", "Request timed out. Your details are unchanged.");
      return fail(503, "unavailable", e instanceof Unavailable ? e.message : "Service unavailable. Try again or continue manually.");
    }
  };
}
