import audio from "../mochila/audio.json";

export type CueName = keyof typeof audio.cues;

export const cue = (name: CueName): number => audio.cues[name];

export const AUDIO_DURATION_SEC = audio.durationSec;

export const WORDS = audio.words;
