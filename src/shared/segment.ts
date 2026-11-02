export type Vec3 = [number, number, number];

// Tramo recto en el plano XZ; `arch` es la altura de su arco en el centro
export type Segment = {
  from: [number, number];
  to: [number, number];
  arch: number;
};

export const ROAD_Y = 0.14;

export const segmentLength = (segment: Segment): number =>
  Math.hypot(segment.to[0] - segment.from[0], segment.to[1] - segment.from[1]);

export const headingOf = (segment: Segment): number =>
  Math.atan2(segment.to[1] - segment.from[1], segment.to[0] - segment.from[0]);

export const pointOn = (segment: Segment, s: number): Vec3 => [
  segment.from[0] + (segment.to[0] - segment.from[0]) * s,
  ROAD_Y + segment.arch * Math.sin(Math.PI * s),
  segment.from[1] + (segment.to[1] - segment.from[1]) * s,
];

// Punto a un costado del tramo: signo + queda al norte/este según el sentido del tramo
export const besideSegment = (
  segment: Segment,
  s: number,
  offset: number,
): [number, number] => {
  const [x, , z] = pointOn(segment, s);
  const heading = headingOf(segment);
  return [x + Math.sin(heading) * offset, z - Math.cos(heading) * offset];
};
