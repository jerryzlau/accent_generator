import { NextRequest } from "next/server";
import { z } from "zod";
import { textToSpeech } from "@/lib/elevenlabs/tts";
import { getAccent } from "@/lib/accents";
import type { AccentId } from "@/types";

const schema = z.object({
  text: z.string().min(1).max(2500),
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
    const audioStream = await textToSpeech(text, accent.voiceId);
    return new Response(audioStream as ReadableStream, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "TTS failed";
    return new Response(JSON.stringify({ error: message }), { status: 500 });
  }
}
