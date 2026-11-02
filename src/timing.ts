import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import audio from "./audio.json";

export type CueName = keyof typeof audio.cues;

export const AUDIO_DURATION_SEC = audio.durationSec;

// Segundo exacto de la palabra ancla en audio.json
export const cue = (name: CueName): number => audio.cues[name];

export const useSec = (): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

// 0 -> 1 entre `from` y `from + duration`
export const ramp = (
  sec: number,
  from: number,
  duration = 0.5,
  easing: (t: number) => number = Easing.bezier(0.16, 1, 0.3, 1),
): number =>
  interpolate(sec, [from, from + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

// Sube al entrar en `from`, baja al llegar a `until`
export const windowed = (
  sec: number,
  from: number,
  until: number,
  fade = 0.25,
): number => Math.min(ramp(sec, from, fade), 1 - ramp(sec, until - fade, fade));
