# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development (custom server with WebSocket support)
npm run dev          # runs tsx server.ts — starts Next.js + WS server on :3000

# Use this if you only need the Next.js app (no WebSocket/realtime)
npm run dev:next     # next dev

npm run build        # next build
npm run lint         # eslint
```

## Environment Variables

Copy and fill before running:

```bash
# .env.local
ELEVENLABS_API_KEY=
OPENAI_API_KEY=
```

ElevenLabs voice IDs in `lib/accents.ts` are defaults — replace with preferred voices from https://elevenlabs.io/voice-library.

## Architecture

### Why a custom server (`server.ts`)

Next.js App Router does not support WebSocket upgrades natively. `server.ts` runs Next.js programmatically via `next()` and attaches a `ws` WebSocket server on the same port (`/ws/realtime`). This is required for the real-time voice conversion feature. `npm run dev` must use this file — not `next dev`.

### Data flows by feature

| Feature | Browser → Server | Server → 3rd party |
|---|---|---|
| TTS | `POST /api/tts` (JSON) | ElevenLabs `textToSpeech.stream()` |
| Voice convert | `POST /api/convert` (multipart) | ElevenLabs `speechToSpeech.stream()` |
| Text rewrite | `POST /api/rewrite` (JSON) | OpenAI GPT-4o `chat.completions` |
| Realtime | WebSocket `/ws/realtime` (binary chunks) | ElevenLabs `speechToSpeech.stream()` per chunk |

### Accent registry (`lib/accents.ts`)

The single source of truth for all accent metadata. Each `Accent` object carries:
- `voiceId` — ElevenLabs voice to use for TTS and S2S
- `rewritePersona` + `phoneticsHint` — injected into the GPT-4o system prompt for text rewriting
- `color`, `flag` — used throughout the UI

When adding or changing accents, update only this file.

### Library structure

```
lib/
  accents.ts                  # Accent registry
  elevenlabs/
    client.ts                 # ElevenLabs SDK singleton (lazy init)
    tts.ts                    # textToSpeech.stream() wrapper
    speech-to-speech.ts       # speechToSpeech.stream() wrapper
    realtime.ts               # WS connection handler (server.ts calls this)
  openai/
    client.ts                 # OpenAI SDK singleton (lazy init)
    rewrite.ts                # GPT-4o accent rewriting
```

### Key patterns

- **API routes** (`app/api/*/route.ts`) use Zod to validate all inputs and return `Response` objects. Audio endpoints stream via `ReadableStream`.
- **Real-time chunking**: `MediaRecorder` fires `ondataavailable` every 2 seconds; each chunk is sent as binary over WebSocket → converted via ElevenLabs S2S → returned as binary MP3.
- **Audio visualization**: `AudioPlayer` uses `AnalyserNode` (Web Audio API) to draw a frequency bar visualization tied to the `<audio>` element's playback. `AudioRecorder` uses a waveform (`getByteTimeDomainData`) while recording.
- **Client singletons**: Both `lib/elevenlabs/client.ts` and `lib/openai/client.ts` lazily instantiate and cache the SDK clients.
