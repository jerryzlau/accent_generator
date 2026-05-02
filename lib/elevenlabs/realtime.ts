import type { WebSocket as WsSocket } from "ws";
import type { IncomingMessage } from "http";
import { speechToSpeech } from "./speech-to-speech";
import { getAccent } from "../accents";
import type { AccentId } from "@/types";

/**
 * Handles a browser WebSocket connection for near-real-time voice conversion.
 *
 * Protocol:
 *   1. Browser sends a JSON init message: { type: "init", accentId: AccentId }
 *   2. Browser sends binary audio chunks (webm/opus from MediaRecorder, ~2s each)
 *   3. Server converts each chunk via ElevenLabs S2S and sends back binary MP3
 *   4. Browser sends { type: "stop" } to signal end of session
 */
export function handleRealtimeConnection(
  ws: WsSocket,
  _req: IncomingMessage
): void {
  let accentVoiceId: string | null = null;
  let isProcessing = false;

  ws.on("message", async (data: Buffer | string) => {
    // JSON control messages
    if (typeof data === "string") {
      try {
        const msg = JSON.parse(data);
        if (msg.type === "init") {
          const accent = getAccent(msg.accentId as AccentId);
          accentVoiceId = accent.voiceId;
          ws.send(JSON.stringify({ type: "ready" }));
        } else if (msg.type === "stop") {
          ws.close();
        }
      } catch {
        ws.send(JSON.stringify({ type: "error", message: "Invalid JSON message" }));
      }
      return;
    }

    // Binary audio chunk
    if (!accentVoiceId) {
      ws.send(JSON.stringify({ type: "error", message: "Send init message first" }));
      return;
    }

    if (isProcessing) return; // drop overlapping chunks to avoid queue buildup
    isProcessing = true;

    try {
      const audioBuffer = Buffer.from(data);
      const convertedStream = await speechToSpeech(audioBuffer, accentVoiceId);

      // Stream converted audio chunks back to the browser
      const reader = convertedStream.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (ws.readyState === 1 /* OPEN */) {
          ws.send(Buffer.from(value));
        }
      }

      ws.send(JSON.stringify({ type: "chunk_done" }));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Conversion failed";
      ws.send(JSON.stringify({ type: "error", message }));
    } finally {
      isProcessing = false;
    }
  });

  ws.on("close", () => {
    // cleanup if needed
  });
}
