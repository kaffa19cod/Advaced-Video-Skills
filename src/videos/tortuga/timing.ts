import audio from "./audio.json";

export type CueName = keyof typeof audio.cues;

export const AUDIO_DURATION_SEC = audio.durationSec;

export const WORDS = audio.words;

// Segundo exacto de la palabra ancla en audio.json
export const cue = (name: CueName): number => audio.cues[name];
