"use client";
import { useState } from "react";
import { AccentSelector } from "@/components/AccentSelector";
import { AudioPlayer } from "@/components/AudioPlayer";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { ACCENTS } from "@/lib/accents";
import type { AccentId } from "@/types";

const PLACEHOLDER_TEXT =
  "The quick brown fox jumps over the lazy dog. I can't believe how wonderful this accent generator is!";

export default function TtsPage() {
  const [accentId, setAccentId] = useState<AccentId>("british");
  const [text, setText] = useState(PLACEHOLDER_TEXT);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const player = useAudioPlayer();
  const accent = ACCENTS[accentId];

  const handleGenerate = async () => {
    if (!text.trim() || isGenerating) return;
    setIsGenerating(true);
    setError(null);
    setAudioUrl(null);

    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, accentId }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `Request failed (${res.status})`);
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      player.playUrl(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-12 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-white mb-2">🗣️ Text → Accented Speech</h1>
        <p className="text-white/60">Type text, pick an accent, and hear it spoken aloud.</p>
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-white/70">Choose an accent</label>
        <AccentSelector value={accentId} onChange={setAccentId} />
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-white/70">
          Your text
          <span className="ml-2 text-white/30 font-normal">({text.length}/2500 chars)</span>
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={2500}
          rows={5}
          className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-white/20 resize-none"
          placeholder="Enter the text you want to convert…"
        />
      </div>

      <button
        onClick={handleGenerate}
        disabled={!text.trim() || isGenerating}
        className="w-full rounded-2xl py-4 font-bold text-white text-lg transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
        style={{
          background: `linear-gradient(135deg, ${accent.color}, ${accent.color}88)`,
          boxShadow: isGenerating ? "none" : `0 4px 30px ${accent.color}55`,
        }}
      >
        {isGenerating ? "Generating…" : `Generate in ${accent.flag} ${accent.name}`}
      </button>

      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-400 text-sm">
          {error}
        </div>
      )}

      {audioUrl && (
        <div className="space-y-2">
          <label className="block text-sm font-medium text-white/70">
            {accent.flag} {accent.name} Audio
          </label>
          <AudioPlayer
            audioUrl={audioUrl}
            state={player.state}
            accentColor={accent.color}
          />
        </div>
      )}
    </div>
  );
}
