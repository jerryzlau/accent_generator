import { NextRequest } from "next/server";
import { z } from "zod";
import { speechToSpeech } from "@/lib/elevenlabs/speech-to-speech";
import { getAccent } from "@/lib/accents";
import type { AccentId } from "@/types";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const schema = z.object({
  accentId: z.string() as z.ZodType<AccentId>,
});

export async function POST(req: NextRequest) {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return new Response(JSON.stringify({ error: "Expected multipart/form-data" }), {
      status: 400,
    });
  }

  const accentId = formData.get("accentId");
  const audioFile = formData.get("audio") as File | null;

  const parsed = schema.safeParse({ accentId });
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: parsed.error.flatten() }), { status: 400 });
  }

  if (!audioFile || !(audioFile instanceof File)) {
    return new Response(JSON.stringify({ error: "Missing audio file" }), { status: 400 });
  }

  if (audioFile.size > MAX_FILE_SIZE) {
    return new Response(JSON.stringify({ error: "File too large (max 10 MB)" }), { status: 413 });
  }

  const accent = getAccent(parsed.data.accentId);

  try {
    const audioBuffer = Buffer.from(await audioFile.arrayBuffer());
    const audioStream = await speechToSpeech(audioBuffer, accent.voiceId);

    return new Response(audioStream as ReadableStream, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Conversion failed";
    return new Response(JSON.stringify({ error: message }), { status: 500 });
  }
}
