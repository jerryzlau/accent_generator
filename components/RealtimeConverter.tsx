"use client";
import { useState, useRef, useCallback } from "react";
import { Mic, Square, Wifi, WifiOff } from "lucide-react";
import { AccentSelector } from "./AccentSelector";
import { useRealtimeConverter } from "@/hooks/useRealtimeConverter";
import { ACCENTS } from "@/lib/accents";
import type { AccentId } from "@/types";
import { cn } from "@/lib/utils";

export function RealtimeConverter() {
  const [accentId, setAccentId] = useState<AccentId>("british");
  const audioQueueRef = useRef<Blob[]>([]);
  const isPlayingRef = useRef(false);

  const playNextChunk = useCallback(async () => {
    if (isPlayingRef.current || audioQueueRef.current.length === 0) return;
    isPlayingRef.current = true;

    const blob = audioQueueRef.current.shift()!;
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.onended = () => {
      URL.revokeObjectURL(url);
      isPlayingRef.current = false;
      playNextChunk();
    };
    audio.onerror = () => {
      URL.revokeObjectURL(url);
      isPlayingRef.current = false;
      playNextChunk();
    };
    await audio.play().catch(() => { isPlayingRef.current = false; });
  }, []);

  const handleAudioChunk = useCallback(
    (chunk: Blob) => {
      audioQueueRef.current.push(chunk);
      playNextChunk();
    },
    [playNextChunk]
  );

  const { state, error, connect, startRecording, stopRecording } = useRealtimeConverter({
    onAudioChunk: handleAudioChunk,
  });

  const accent = ACCENTS[accentId];

  const handleStart = async () => {
    await connect(accentId);
  };

  const handleRecord = async () => {
    await startRecording();
  };

  const handleStop = () => {
    stopRecording();
    audioQueueRef.current = [];
  };

  return (
    <div className="space-y-6">
      <AccentSelector value={accentId} onChange={setAccentId} />

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
        {/* Status indicator */}
        <div className="flex items-center gap-2 text-sm">
          {state === "idle" && (
            <>
              <WifiOff className="h-4 w-4 text-white/40" />
              <span className="text-white/40">Not connected</span>
            </>
          )}
          {state === "connecting" && (
            <>
              <Wifi className="h-4 w-4 text-yellow-400 animate-pulse" />
              <span className="text-yellow-400">Connecting…</span>
            </>
          )}
          {(state === "ready" || state === "recording") && (
            <>
              <Wifi className="h-4 w-4" style={{ color: accent.color }} />
              <span style={{ color: accent.color }}>
                Connected · {accent.flag} {accent.name}
              </span>
            </>
          )}
          {state === "error" && (
            <>
              <WifiOff className="h-4 w-4 text-red-400" />
              <span className="text-red-400">Error: {error}</span>
            </>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-3">
          {state === "idle" && (
            <button
              onClick={handleStart}
              className="flex items-center gap-2 rounded-full px-6 py-3 font-bold text-white transition-all hover:scale-105 active:scale-95"
              style={{ background: `linear-gradient(135deg, ${accent.color}, ${accent.color}88)` }}
            >
              <Wifi className="h-5 w-5" />
              Connect
            </button>
          )}

          {state === "ready" && (
            <button
              onClick={handleRecord}
              className="flex items-center gap-2 rounded-full px-6 py-3 font-bold text-white transition-all hover:scale-105 active:scale-95"
              style={{ background: `linear-gradient(135deg, ${accent.color}, ${accent.color}88)` }}
            >
              <Mic className="h-5 w-5" />
              Start Speaking
            </button>
          )}

          {state === "recording" && (
            <button
              onClick={handleStop}
              className="flex items-center gap-2 rounded-full bg-red-500 px-6 py-3 font-bold text-white animate-pulse transition-all hover:scale-105 active:scale-95"
            >
              <Square className="h-4 w-4 fill-current" />
              Stop
            </button>
          )}
        </div>

        {state === "recording" && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-red-400">
              <span className="h-2 w-2 rounded-full bg-red-400 animate-pulse" />
              Recording — speak now. Converted audio will play as it arrives.
            </div>
            <p className={cn("text-xs text-white/40")}>
              Audio is chunked every 2 seconds and converted in near-real-time (~3–5s latency).
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
