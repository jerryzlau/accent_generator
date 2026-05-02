import { FeatureCard } from "@/components/FeatureCard";
import { ACCENT_LIST } from "@/lib/accents";

const FEATURES = [
  {
    href: "/tts",
    icon: "🗣️",
    title: "Text → Accented Speech",
    description: "Type any text and hear it spoken in your chosen accent using state-of-the-art voice synthesis.",
    color: "#3b82f6",
    gradient: "radial-gradient(ellipse at top left, #3b82f620, transparent)",
  },
  {
    href: "/convert",
    icon: "🎙️",
    title: "Voice Accent Converter",
    description: "Upload a recording or record yourself live, then hear your voice converted to any accent.",
    color: "#8b5cf6",
    gradient: "radial-gradient(ellipse at top left, #8b5cf620, transparent)",
  },
  {
    href: "/rewrite",
    icon: "✍️",
    title: "Text Accent Rewriter",
    description: "Phonetically rewrite any text to represent how it would be said in different accents and dialects.",
    color: "#ec4899",
    gradient: "radial-gradient(ellipse at top left, #ec489920, transparent)",
  },
  {
    href: "/realtime",
    icon: "⚡",
    title: "Live Voice Conversion",
    description: "Speak into your microphone and hear your voice converted to a different accent in near-real-time.",
    color: "#f59e0b",
    gradient: "radial-gradient(ellipse at top left, #f59e0b20, transparent)",
  },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      {/* Hero */}
      <div className="mb-16 text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/60">
          <span>🌍</span>
          <span>10 accents · Powered by ElevenLabs &amp; GPT-4o</span>
        </div>
        <h1 className="mb-4 text-5xl font-black tracking-tight text-white sm:text-7xl">
          Speak Any{" "}
          <span
            className="bg-clip-text text-transparent"
            style={{
              backgroundImage: "linear-gradient(135deg, #8b5cf6, #ec4899, #3b82f6)",
            }}
          >
            Accent
          </span>
        </h1>
        <p className="mx-auto max-w-xl text-lg text-white/60">
          Convert text to speech, transform recordings, rewrite text phonetically, or go live —
          all in 10 different accents from around the world.
        </p>
      </div>

      {/* Feature cards */}
      <div className="mb-16 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {FEATURES.map((f) => (
          <FeatureCard key={f.href} {...f} />
        ))}
      </div>

      {/* Accent showcase */}
      <div className="text-center">
        <p className="mb-4 text-sm font-medium text-white/40 uppercase tracking-widest">
          Available Accents
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {ACCENT_LIST.map((accent) => (
            <span
              key={accent.id}
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-white/70"
            >
              <span>{accent.flag}</span>
              <span>{accent.name}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
