import { getElevenLabsClient } from "./client";

export async function textToSpeech(
  text: string,
  voiceId: string
): Promise<ReadableStream<Uint8Array>> {
  const client = getElevenLabsClient();

  // stream() returns audio as a ReadableStream, which we can pipe directly
  // to the HTTP response — audio starts playing before full generation completes.
  const audioStream = await client.textToSpeech.stream(voiceId, {
    text,
    modelId: "eleven_multilingual_v2",
    outputFormat: "mp3_44100_128",
    voiceSettings: {
      stability: 0.5,
      similarityBoost: 0.75,
    },
  });

  return audioStream;
}
