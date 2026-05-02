import type { Accent, AccentId } from "@/types";

/**
 * Central accent registry.
 *
 * Voice IDs are ElevenLabs premade voices — swap any of these for your own
 * cloned or preferred voices from https://elevenlabs.io/voice-library
 */
export const ACCENTS: Record<AccentId, Accent> = {
  british: {
    id: "british",
    name: "British RP",
    region: "England",
    flag: "🇬🇧",
    color: "#3b82f6",
    voiceId: "onwK4e9ZLuTAKqWW03F9", // Daniel — British male
    rewritePersona: "a well-spoken British person from England using Received Pronunciation",
    phoneticsHint:
      "Drop the 'r' after vowels (can't → cahnt), use 'brilliant' and 'quite', say 'lorry' not 'truck', 'flat' not 'apartment'",
  },
  american: {
    id: "american",
    name: "American General",
    region: "Midwest USA",
    flag: "🇺🇸",
    color: "#ef4444",
    voiceId: "21m00Tcm4TlvDq8ikWAM", // Rachel — American female
    rewritePersona: "a standard American speaker from the Midwest with a neutral accent",
    phoneticsHint:
      "Rhotic 'r' sounds, 'cot-caught' merger, use 'apartment', 'truck', 'elevator', 'faucet'",
  },
  australian: {
    id: "australian",
    name: "Australian",
    region: "Australia",
    flag: "🇦🇺",
    color: "#f59e0b",
    voiceId: "IKne3meq5aSn9XLyUdCD", // Charlie — Australian male
    rewritePersona: "a friendly Australian from Sydney",
    phoneticsHint:
      "Raise short 'i' sounds, use 'arvo', 'arvo', 'heaps', 'crikey', 'no worries', 'mate', shorten words with -o (afternoon → arvo)",
  },
  scottish: {
    id: "scottish",
    name: "Scottish",
    region: "Scotland",
    flag: "🏴󠁧󠁢󠁳󠁣󠁴󠁿",
    color: "#8b5cf6",
    voiceId: "XB0fDUnXU5powFXDhCwa", // Charlotte — used as Scottish placeholder
    rewritePersona: "a Scottish person from Edinburgh",
    phoneticsHint:
      "Roll the 'r', use 'wee' for small, 'aye' for yes, 'nae' for no, 'braw' for good, 'dinnae' for don't, 'outwith' instead of 'outside of'",
  },
  irish: {
    id: "irish",
    name: "Irish",
    region: "Ireland",
    flag: "🇮🇪",
    color: "#10b981",
    voiceId: "D38z5RcWu1voky8WS1ja", // Fin — Irish male
    rewritePersona: "a friendly Irish person from Dublin",
    phoneticsHint:
      "Use 'grand' for great, 'deadly' for awesome, 'your man/woman' instead of 'he/she', 'craic' for fun, 'bold' for naughty, 'desperate' for terrible",
  },
  "southern-us": {
    id: "southern-us",
    name: "Southern US",
    region: "American South",
    flag: "🤠",
    color: "#f97316",
    voiceId: "pNInz6obpgDQGcFmaJgB", // Adam — used as Southern placeholder
    rewritePersona: "a friendly person from the American South (Georgia/Tennessee)",
    phoneticsHint:
      "Use 'y'all', 'fixin' to', 'bless your heart', 'reckon', 'ain't', drop final 'g' (going → goin'), elongate vowels",
  },
  "new-york": {
    id: "new-york",
    name: "New York",
    region: "New York City, USA",
    flag: "🗽",
    color: "#ec4899",
    voiceId: "ErXwobaYiN019PkySvjV", // Antoni — used as NY placeholder
    rewritePersona: "a native New Yorker from Brooklyn or the Bronx",
    phoneticsHint:
      "Drop the 'r' after vowels (water → wata), use 'youse', 'fuhgeddaboudit', 'deadass', 'mad' as 'very', 'brick' for cold",
  },
  indian: {
    id: "indian",
    name: "Indian English",
    region: "India",
    flag: "🇮🇳",
    color: "#f59e0b",
    voiceId: "TX3LPaxmHKxFdv7VOQHJ", // Liam — used as placeholder
    rewritePersona: "an educated Indian English speaker",
    phoneticsHint:
      "Use 'itself' for emphasis (he himself said), 'kindly do the needful', 'prepone' meetings, 'revert' for reply, stress on first syllable of words",
  },
  "south-african": {
    id: "south-african",
    name: "South African",
    region: "South Africa",
    flag: "🇿🇦",
    color: "#06b6d4",
    voiceId: "AZnzlk1XvdvUeBnXmlld", // Domi — used as SA placeholder
    rewritePersona: "a South African English speaker (Cape Town or Johannesburg)",
    phoneticsHint:
      "Use 'ja' for yes, 'lekker' for great/delicious, 'braai' for barbecue, 'robot' for traffic light, 'shame' as an expression of sympathy, 'now now' for soon",
  },
  french: {
    id: "french",
    name: "French",
    region: "France",
    flag: "🇫🇷",
    color: "#6366f1",
    voiceId: "EXAVITQu4vr4xnSDxMaL", // Bella — used as French placeholder
    rewritePersona: "a French person speaking English with a French accent and mannerisms",
    phoneticsHint:
      "Drop 'h' at word starts, use 'non?' at end of sentences, say 'how you say', use 'zis', 'zat', 'ze' for 'this', 'that', 'the', add 'euh' filler",
  },
};

export const ACCENT_LIST = Object.values(ACCENTS);

export function getAccent(id: AccentId): Accent {
  return ACCENTS[id];
}
