import { expect, test, vi } from "vitest";
import { POST } from "@/app/api/brief/route";
import { sampleBrief } from "@/lib/fixtures";
import { claude, network, post } from "./offline";

const today = "2026-12-12";
const text = "Cake and flowers for 12 next week, East Austin pickup at 11. $100 before tax.";
const fields = sampleBrief(today);

test("the Claude request includes the injected Austin date and returns editable fields", async () => {
  const response = { fields, question: null };
  network.mockResolvedValueOnce(claude(response));
  const res = await POST(post({ today, text }));
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual(response);
  expect(res.headers.get("Cache-Control")).toBe("no-store");
  expect(network).toHaveBeenCalledOnce();
  const body = JSON.parse(String(network.mock.calls[0][1]?.body));
  expect(JSON.parse(body.messages[0].content)).toEqual({ today, text });
  expect(body.output_config.format.type).toBe("json_schema");
});

test("B10: missing or invalid terms stay unknown with a question", async () => {
  const incomplete = { ...fields, date: "2026-02-30", guests: 2.5, budgetCents: null, fulfillment: null };
  network.mockResolvedValueOnce(claude({ fields: incomplete, question: null }));
  const res = await POST(post({ today, text: "Cake and flowers sometime next week" }));
  expect(await res.json()).toMatchObject({
    fields: { guests: null, date: null, budgetCents: null, fulfillment: null },
    question: expect.stringMatching(/before tax/i),
  });
});

test("B10: unsupported delivery stays delivery even when Claude omits the question", async () => {
  network.mockResolvedValueOnce(claude({ fields: { ...fields, fulfillment: "delivery" }, question: null }));
  const res = await POST(post({ today, text: "Delivery only" }));
  expect(await res.json()).toMatchObject({
    fields: { fulfillment: "delivery" }, question: expect.stringMatching(/pickup/i),
  });
});

test.each(["ANTHROPIC_API_KEY", "ANTHROPIC_MODEL"])("missing %s returns 503 before any call", async key => {
  vi.stubEnv(key, undefined);
  const res = await POST(post({ today, text }));
  expect(res.status).toBe(503);
  expect(await res.json()).toEqual({ error: "unavailable", message: expect.any(String) });
  expect(network).not.toHaveBeenCalled();
});

test("bad requests fail before inference", async () => {
  for (const data of [{ text, today: "tomorrow" }, { today, text: " " }, { today, text: "a".repeat(2001) }]) {
    expect((await POST(post(data))).status).toBe(400);
  }
  expect(network).not.toHaveBeenCalled();
});

test("B14: malformed output yields a manual fallback without exposing the response", async () => {
  network.mockResolvedValueOnce(claude({ debug: "private provider error" }));
  const res = await POST(post({ today, text }));
  expect(res.status).toBe(503);
  expect(await res.json()).toEqual({ error: "unavailable", message: expect.stringMatching(/manual/i) });
});

test("B14: a 10 second Claude timeout returns 504 without retrying", async () => {
  const deadline = new AbortController();
  const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValueOnce(deadline.signal);
  network.mockImplementationOnce(async () => {
    deadline.abort();
    throw new Error("request aborted");
  });
  const res = await POST(post({ today, text }));
  expect(timeout).toHaveBeenCalledWith(10000);
  expect(res.status).toBe(504);
  expect(await res.json()).toEqual({ error: "timeout", message: expect.any(String) });
  expect(network).toHaveBeenCalledOnce();
});
