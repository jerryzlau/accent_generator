"use client";
import { useState } from "react";
import { AccentSelector } from "@/components/AccentSelector";
import { ACCENTS } from "@/lib/accents";
import type { AccentId, RewriteResponse } from "@/types";

const EXAMPLES = [
  "I can't believe it's not butter!",
  "Water under the bridge, mate.",
  "I'm going to the grocery store later this afternoon.",
  "That was absolutely brilliant, I must say.",
];

export default function RewritePage() {
  const [accentId, setAccentId] = useState<AccentId>("british");
  const [text, setText] = useState(EXAMPLES[0]);
  const [result, setResult] = useState<RewriteResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accent = ACCENTS[accentId];

  const handleRewrite = async () => {
    if (!text.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, accentId }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `Request failed (${res.status})`);
      }
      const data: RewriteResponse = await res.json();
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Rewrite failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-12 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-white mb-2">✍️ Text Accent Rewriter</h1>
        <p className="text-white/60">
          See how your text would look written phonetically in a different accent or dialect.
        </p>
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-white/70">Target accent</label>
        <AccentSelector value={accentId} onChange={setAccentId} />
      </div>

      {/* Example phrases */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-white/40">Quick examples</label>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              onClick={() => setText(ex)}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-white/60 hover:text-white hover:border-white/30 transition-all"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-white/70">
          Your text
          <span className="ml-2 text-white/30 font-normal">({text.length}/1000 chars)</span>
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={1000}
          rows={4}
          className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-white/20 resize-none"
          placeholder="Enter text to rewrite in the selected accent…"
        />
      </div>

      <button
        onClick={handleRewrite}
        disabled={!text.trim() || isLoading}
        className="w-full rounded-2xl py-4 font-bold text-white text-lg transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
        style={{
          background: `linear-gradient(135deg, ${accent.color}, ${accent.color}88)`,
          boxShadow: isLoading ? "none" : `0 4px 30px ${accent.color}55`,
        }}
      >
        {isLoading ? "Rewriting…" : `Rewrite in ${accent.flag} ${accent.name}`}
      </button>

      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-400 text-sm">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2">
              <p className="text-xs font-medium text-white/40 uppercase tracking-widest">Original</p>
              <p className="text-white leading-relaxed">{result.original}</p>
            </div>
            <div
              className="rounded-2xl border p-4 space-y-2"
              style={{
                borderColor: `${accent.color}44`,
                background: `${accent.color}11`,
              }}
            >
              <p className="text-xs font-medium uppercase tracking-widest" style={{ color: accent.color }}>
                {accent.flag} {accent.name}
              </p>
              <p className="text-white font-medium leading-relaxed">{result.rewritten}</p>
            </div>
          </div>
          {result.explanation && (
            <div className="rounded-2xl border border-white/5 bg-white/5 px-4 py-3">
              <p className="text-xs text-white/40 font-medium uppercase tracking-widest mb-1">What changed</p>
              <p className="text-sm text-white/70">{result.explanation}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
