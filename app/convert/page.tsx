"use client";
import { useState, useRef } from "react";
import { Upload } from "lucide-react";
import { AccentSelector } from "@/components/AccentSelector";
import { AudioRecorder } from "@/components/AudioRecorder";
import { AudioPlayer } from "@/components/AudioPlayer";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { ACCENTS } from "@/lib/accents";
import type { AccentId } from "@/types";

export default function ConvertPage() {
  const [accentId, setAccentId] = useState<AccentId>("british");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inputMode, setInputMode] = useState<"upload" | "record">("upload");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const recorder = useAudioRecorder();
  const player = useAudioPlayer();
  const accent = ACCENTS[accentId];

  const getAudioBlob = (): Blob | null => {
    if (inputMode === "upload") return uploadedFile;
    return recorder.audioBlob;
  };

  const handleConvert = async () => {
    const blob = getAudioBlob();
    if (!blob || isConverting) return;

    setIsConverting(true);
    setError(null);
    setOutputUrl(null);

    try {
      const form = new FormData();
      form.append("audio", blob, "audio.webm");
      form.append("accentId", accentId);

      const res = await fetch("/api/convert", { method: "POST", body: form });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `Request failed (${res.status})`);
      }

      const outBlob = await res.blob();
      const url = URL.createObjectURL(outBlob);
      setOutputUrl(url);
      player.playUrl(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Conversion failed");
    } finally {
      setIsConverting(false);
    }
  };

  const hasInput = inputMode === "upload" ? !!uploadedFile : recorder.state === "stopped";

  return (
    <div className="mx-auto max-w-3xl px-6 py-12 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-white mb-2">🎙️ Voice Accent Converter</h1>
        <p className="text-white/60">Upload or record audio, then convert it to your chosen accent.</p>
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-white/70">Target accent</label>
        <AccentSelector value={accentId} onChange={setAccentId} />
      </div>

      {/* Input mode toggle */}
      <div className="flex rounded-2xl border border-white/10 bg-white/5 p-1 gap-1">
        {(["upload", "record"] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => setInputMode(mode)}
            className="flex-1 rounded-xl py-2 text-sm font-medium transition-all"
            style={
              inputMode === mode
                ? { background: accent.color, color: "white" }
                : { color: "rgba(255,255,255,0.5)" }
            }
          >
            {mode === "upload" ? "📁 Upload File" : "🎤 Record"}
          </button>
        ))}
      </div>

      {/* Input area */}
      {inputMode === "upload" ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-white/20 px-8 py-10 cursor-pointer hover:border-white/40 transition-colors"
        >
          <Upload className="h-8 w-8 text-white/40" />
          {uploadedFile ? (
            <div className="text-center">
              <p className="font-medium text-white">{uploadedFile.name}</p>
              <p className="text-sm text-white/40">{(uploadedFile.size / 1024).toFixed(0)} KB</p>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-white/60">Click to upload an audio file</p>
              <p className="text-sm text-white/30">MP3, WAV, WEBM, OGG — up to 10 MB</p>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            className="sr-only"
            onChange={(e) => setUploadedFile(e.target.files?.[0] ?? null)}
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <AudioRecorder
            state={recorder.state}
            analyserNode={recorder.analyserNode}
            onStart={recorder.startRecording}
            onStop={recorder.stopRecording}
            onReset={recorder.reset}
            accentColor={accent.color}
          />
          {recorder.audioUrl && (
            <div className="mt-4">
              <p className="text-sm text-white/50 mb-2">Your recording:</p>
              <audio src={recorder.audioUrl} controls className="w-full h-8" style={{ colorScheme: "dark" }} />
            </div>
          )}
        </div>
      )}

      <button
        onClick={handleConvert}
        disabled={!hasInput || isConverting}
        className="w-full rounded-2xl py-4 font-bold text-white text-lg transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
        style={{
          background: `linear-gradient(135deg, ${accent.color}, ${accent.color}88)`,
          boxShadow: isConverting ? "none" : `0 4px 30px ${accent.color}55`,
        }}
      >
        {isConverting ? "Converting…" : `Convert to ${accent.flag} ${accent.name}`}
      </button>

      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-400 text-sm">
          {error}
        </div>
      )}

      {outputUrl && (
        <div className="space-y-2">
          <label className="block text-sm font-medium text-white/70">
            Converted: {accent.flag} {accent.name}
          </label>
          <AudioPlayer audioUrl={outputUrl} state={player.state} accentColor={accent.color} />
        </div>
      )}
    </div>
  );
}
