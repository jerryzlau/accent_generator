import { NextRequest } from "next/server";
import { z } from "zod";
import { rewriteWithAccent } from "@/lib/openai/rewrite";
import { getAccent } from "@/lib/accents";
import type { AccentId } from "@/types";

const schema = z.object({
  text: z.string().min(1).max(1000),
  accentId: z.string() as z.ZodType<AccentId>,
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: parsed.error.flatten() }), { status: 400 });
  }

  const { text, accentId } = parsed.data;
  const accent = getAccent(accentId);

  try {
    const result = await rewriteWithAccent(text, accent);
    return new Response(
      JSON.stringify({ original: text, ...result, accentId }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Rewrite failed";
    return new Response(JSON.stringify({ error: message }), { status: 500 });
  }
}
