"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import type { AccentId } from "@/types";

export type RTState = "idle" | "connecting" | "ready" | "recording" | "error";

interface UseRealtimeConverterOptions {
  onAudioChunk?: (chunk: Blob) => void;
}

export function useRealtimeConverter({ onAudioChunk }: UseRealtimeConverterOptions = {}) {
  const [state, setState] = useState<RTState>("idle");
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const onAudioChunkRef = useRef(onAudioChunk);
  useEffect(() => { onAudioChunkRef.current = onAudioChunk; }, [onAudioChunk]);

  const connect = useCallback(async (accentId: AccentId) => {
    setState("connecting");
    setError(null);

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws/realtime`);
    ws.binaryType = "arraybuffer";
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: "init", accentId }));
    };

    ws.onmessage = (event) => {
      if (typeof event.data === "string") {
        const msg = JSON.parse(event.data) as { type: string; message?: string };
        if (msg.type === "ready") setState("ready");
        if (msg.type === "error") {
          setError(msg.message ?? "Unknown error");
          setState("error");
        }
      } else {
        // Binary: converted audio chunk
        const blob = new Blob([event.data], { type: "audio/mpeg" });
        onAudioChunkRef.current?.(blob);
      }
    };

    ws.onerror = () => {
      setError("WebSocket connection failed");
      setState("error");
    };

    ws.onclose = () => {
      if (state !== "error") setState("idle");
    };
  }, [state]);

  const startRecording = useCallback(async () => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;

    const recorder = new MediaRecorder(stream, {
      mimeType: MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm",
    });

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0 && wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(e.data);
      }
    };

    // Send a chunk every 2 seconds for near-real-time conversion
    recorder.start(2000);
    mediaRecorderRef.current = recorder;
    setState("recording");
  }, []);

  const stopRecording = useCallback(() => {
    mediaRecorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    wsRef.current?.send(JSON.stringify({ type: "stop" }));
    wsRef.current?.close();
    setState("idle");
  }, []);

  const disconnect = useCallback(() => {
    stopRecording();
  }, [stopRecording]);

  return { state, error, connect, startRecording, stopRecording, disconnect };
}
