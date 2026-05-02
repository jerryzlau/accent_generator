export type AccentId =
  | "british"
  | "american"
  | "australian"
  | "scottish"
  | "irish"
  | "southern-us"
  | "new-york"
  | "indian"
  | "south-african"
  | "french";

export interface Accent {
  id: AccentId;
  name: string;
  region: string;
  flag: string;
  color: string; // CSS gradient / tailwind color key
  /** ElevenLabs voice ID — replace with preferred voices from elevenlabs.io/voice-library */
  voiceId: string;
  /** Short descriptor used in the GPT-4 rewrite prompt */
  rewritePersona: string;
  /** Example phonetic quirks for the rewrite prompt */
  phoneticsHint: string;
}

export interface TTSRequest {
  text: string;
  accentId: AccentId;
}

export interface ConvertRequest {
  accentId: AccentId;
}

export interface RewriteRequest {
  text: string;
  accentId: AccentId;
}

export interface RewriteResponse {
  original: string;
  rewritten: string;
  accentId: AccentId;
  explanation: string;
}
