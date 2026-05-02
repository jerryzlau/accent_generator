"use client";
import { useEffect, useRef } from "react";
import { Mic, Square, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RecorderState } from "@/hooks/useAudioRecorder";

interface Props {
  state: RecorderState;
  analyserNode: AnalyserNode | null;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
  accentColor?: string;
  className?: string;
}

export function AudioRecorder({
  state,
  analyserNode,
  onStart,
  onStop,
  onReset,
  accentColor = "#8b5cf6",
  className,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!analyserNode || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      animFrameRef.current = requestAnimationFrame(draw);
      const bufferLength = analyserNode.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyserNode.getByteTimeDomainData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 2;
      ctx.beginPath();

      const sliceWidth = canvas.width / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * canvas.height) / 2;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        x += sliceWidth;
      }
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
    };

    draw();
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [analyserNode, accentColor]);

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      {/* Waveform canvas — shown while recording */}
      <canvas
        ref={canvasRef}
        width={400}
        height={60}
        className={cn(
          "w-full h-14 rounded-xl border border-white/10 bg-black/30 transition-opacity duration-300",
          state === "recording" ? "opacity-100" : "opacity-30"
        )}
      />

      <div className="flex gap-3">
        {state === "idle" && (
          <button
            onClick={onStart}
            className="flex items-center gap-2 rounded-full px-6 py-3 font-bold text-white transition-all hover:scale-105 active:scale-95"
            style={{ background: `linear-gradient(135deg, ${accentColor}, ${accentColor}99)` }}
          >
            <Mic className="h-5 w-5" />
            Start Recording
          </button>
        )}

        {state === "recording" && (
          <button
            onClick={onStop}
            className="flex items-center gap-2 rounded-full bg-red-500 px-6 py-3 font-bold text-white animate-pulse transition-all hover:scale-105 active:scale-95"
          >
            <Square className="h-4 w-4 fill-current" />
            Stop
          </button>
        )}

        {state === "stopped" && (
          <button
            onClick={onReset}
            className="flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 font-medium text-white/70 hover:text-white transition-all hover:scale-105 active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
            Re-record
          </button>
        )}
      </div>

      {state === "recording" && (
        <div className="flex items-center gap-2 text-sm text-red-400">
          <span className="h-2 w-2 rounded-full bg-red-400 animate-pulse" />
          Recording…
        </div>
      )}
    </div>
  );
}
