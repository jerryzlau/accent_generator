import { getOpenAIClient } from "./client";
import type { Accent } from "@/types";

export interface RewriteResult {
  rewritten: string;
  explanation: string;
}

/**
 * Rewrite text to phonetically / linguistically represent the given accent.
 * Uses GPT-4o for accuracy and creativity.
 */
export async function rewriteWithAccent(
  text: string,
  accent: Accent
): Promise<RewriteResult> {
  const client = getOpenAIClient();

  const systemPrompt = `You are ${accent.rewritePersona}.
Your task is to rewrite English text so it reads as if spoken aloud in your accent and dialect.

Guidelines:
- ${accent.phoneticsHint}
- Modify spelling, word choice, and phrasing to reflect authentic speech patterns
- Keep the core meaning intact — this is accent representation, not translation
- Don't overdo it — aim for natural, readable phonetic representation
- Return ONLY valid JSON matching this schema (no markdown, no explanation outside JSON):
  {"rewritten": "<accent rewrite>", "explanation": "<one sentence explaining the main changes made>"}`;

  const response = await client.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: text },
    ],
    temperature: 0.7,
    response_format: { type: "json_object" },
  });

  const raw = response.choices[0].message.content ?? "{}";
  const parsed = JSON.parse(raw) as RewriteResult;
  return {
    rewritten: parsed.rewritten ?? text,
    explanation: parsed.explanation ?? "",
  };
}
