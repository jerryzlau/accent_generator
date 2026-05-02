import { getElevenLabsClient } from "./client";

/**
 * Convert an audio buffer to the target voice/accent.
 * Uses ElevenLabs Speech-to-Speech streaming endpoint.
 * @param audioBuffer - Raw audio bytes (mp3, wav, webm, etc.)
 * @param voiceId     - Target ElevenLabs voice ID
 */
export async function speechToSpeech(
  audioBuffer: Buffer,
  voiceId: string
): Promise<ReadableStream<Uint8Array>> {
  const client = getElevenLabsClient();

  const audioStream = await client.speechToSpeech.stream(voiceId, {
    audio: audioBuffer,
    modelId: "eleven_multilingual_sts_v2",
    outputFormat: "mp3_44100_128",
    // voiceSettings must be JSON-encoded string for the streaming STS endpoint
    voiceSettings: JSON.stringify({ stability: 0.5, similarity_boost: 0.75 }),
  });

  return audioStream;
}
