import { RealtimeConverter } from "@/components/RealtimeConverter";

export default function RealtimePage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-white mb-2">⚡ Live Voice Conversion</h1>
        <p className="text-white/60">
          Speak into your microphone and hear your voice converted to a different accent in near-real-time.
        </p>
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-yellow-500/20 bg-yellow-500/10 px-4 py-3">
          <span className="text-yellow-400 mt-0.5">ℹ️</span>
          <p className="text-sm text-yellow-300/80">
            Audio is chunked every ~2 seconds and sent for conversion. Expect 3–5 second latency per chunk.
            For lower latency, upgrade to ElevenLabs Pro and use their native streaming WebSocket API.
          </p>
        </div>
      </div>

      <RealtimeConverter />
    </div>
  );
}
