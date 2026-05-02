"use client";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import type { PlayerState } from "@/hooks/useAudioPlayer";

interface Props {
  audioUrl: string | null;
  state: PlayerState;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  className?: string;
  accentColor?: string;
}

export function AudioPlayer({
  audioUrl,
  state,
  onPlay,
  onPause,
  onEnded,
  className,
  accentColor = "#8b5cf6",
}: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;

    audio.src = audioUrl;

    const onPlayEvent = () => { onPlay?.(); };
    const onPauseEvent = () => { onPause?.(); };
    const onEndedEvent = () => { onEnded?.(); };

    audio.addEventListener("play", onPlayEvent);
    audio.addEventListener("pause", onPauseEvent);
    audio.addEventListener("ended", onEndedEvent);

    // Set up Web Audio for visualization when audio starts
    const setupViz = () => {
      if (ctxRef.current) return;
      const ctx = new AudioContext();
      const src = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      src.connect(analyser);
      analyser.connect(ctx.destination);
      ctxRef.current = ctx;
      analyserRef.current = analyser;
      drawWaveform();
    };

    audio.addEventListener("play", setupViz, { once: true });

    return () => {
      audio.removeEventListener("play", onPlayEvent);
      audio.removeEventListener("pause", onPauseEvent);
      audio.removeEventListener("ended", onEndedEvent);
    };
  }, [audioUrl, onPlay, onPause, onEnded]);

  const drawWaveform = () => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      animFrameRef.current = requestAnimationFrame(draw);
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height;
        const alpha = 0.4 + (dataArray[i] / 255) * 0.6;
        ctx.fillStyle = accentColor + Math.round(alpha * 255).toString(16).padStart(2, "0");
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);
        x += barWidth;
      }
    };

    draw();
  };

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      ctxRef.current?.close();
    };
  }, []);

  if (!audioUrl) return null;

  return (
    <div className={cn("rounded-2xl border border-white/10 bg-white/5 p-4", className)}>
      <canvas
        ref={canvasRef}
        width={400}
        height={60}
        className="w-full h-14 rounded-lg mb-3"
      />
      <audio
        ref={audioRef}
        controls
        className="w-full accent-current h-8"
        style={{ colorScheme: "dark" }}
      />
      {state === "loading" && (
        <p className="text-xs text-white/50 mt-2 text-center">Generating audio…</p>
      )}
    </div>
  );
}
