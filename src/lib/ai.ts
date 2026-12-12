// ─────────────────────────────────────────────────────────────
// Claude API helper (server-side only — never imported by the browser,
// so the API key stays secret).
// ─────────────────────────────────────────────────────────────
import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";

export const MODEL = "claude-opus-5-5";

/** True when an API key is configured. Without one, routes use offline fallbacks. */
export function aiEnabled(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

let client: Anthropic | null = null;
function getClient(): Anthropic {
  client ??= new Anthropic();
  return client;
}

/**
 * Ask Claude a question and get back JSON that matches `schema`.
 * Throws if the call fails, so callers can fall back to offline mode.
 */
export async function askForJson<S extends z.ZodType>(opts: {
  system: string;
  prompt: string;
  schema: S;
}): Promise<z.infer<S>> {
  const response = await getClient().beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    // "low" effort keeps responses fast enough for a live demo.
    output_config: { effort: "low", format: betaZodOutputFormat(opts.schema) },
    // If the model declines a request, the API retries on a fallback model automatically.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: opts.system,
    messages: [{ role: "user", content: opts.prompt }],
  });

  if (response.stop_reason === "refusal") {
    throw new Error("Claude declined this request.");
  }
  if (!response.parsed_output) {
    throw new Error(`Claude returned no usable JSON (stop_reason: ${response.stop_reason}).`);
  }
  return response.parsed_output as z.infer<S>;
}
