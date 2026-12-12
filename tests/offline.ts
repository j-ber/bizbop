import { afterEach, beforeEach, vi } from "vitest";

// Exercise the real SDK parser and HTTP handlers. Never let fetch leave the test.
export const network = vi.fn<typeof fetch>();
beforeEach(() => {
  vi.stubEnv("ANTHROPIC_API_KEY", "unit-test");
  vi.stubEnv("ANTHROPIC_MODEL", "offline-test-model");
  vi.stubEnv("TAVILY_API_KEY", "unit-test");
  vi.stubEnv("ANTHROPIC_BASE_URL", "https://claude.example");
  vi.stubGlobal("fetch", network.mockReset().mockRejectedValue(new Error("Unexpected fetch")));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

export function post(data: unknown) {
  return new Request("https://demo.example", { method: "POST", body: JSON.stringify(data) });
}

export function claude(data: unknown) {
  return Response.json({
    id: "offline", type: "message", role: "assistant", model: "offline-test-model",
    content: [{ type: "text", text: JSON.stringify(data) }], stop_reason: "end_turn",
    stop_sequence: null, usage: { input_tokens: 0, output_tokens: 0 },
  });
}
