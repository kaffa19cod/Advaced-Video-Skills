import audio from "./audio.json";

export const AUDIO_DURATION_SEC = audio.durationSec;
export const WORDS = audio.words;

// Segundo en que empieza la palabra número `index` de audio.json: toda sincronía sale de aquí
export const w = (index: number): number => audio.words[index].startSec;
