import audio from "./audio.json";

export const AUDIO_DURATION_SEC = audio.durationSec;
export const WORDS = audio.words;

// Segundo en que empieza / termina la palabra i de la narración
export const w = (i: number): number => WORDS[i].startSec;
export const we = (i: number): number => WORDS[i].endSec;
