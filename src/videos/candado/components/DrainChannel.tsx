import { useMemo } from "react";
import { CatmullRomCurve3, TubeGeometry, Vector3 } from "three";
import { ramp, useSec, windowed } from "../../../shared/timing";
import {
  BODY_BOTTOM,
  CHANNEL,
  cutaway,
  HOLE,
  needleProgress,
  oilProgress,
} from "../lockState";
import { cue } from "../timing";

const TAIL_LENGTH = 5;

// Tramo del conducto desde el agujero hasta `progress`; con cola recta por debajo si se pide
const pathGeometry = (progress: number, radius: number, tail: number) => {
  const points: Vector3[] = [];
  if (tail > 0) {
    points.push(new Vector3(HOLE[0], BODY_BOTTOM - tail, HOLE[2]));
    points.push(new Vector3(HOLE[0], BODY_BOTTOM - tail / 2, HOLE[2]));
  }
  const samples = 18;
  for (let i = 0; i <= samples; i++) {
    points.push(CHANNEL.getPoint((Math.max(0.01, progress) * i) / samples));
  }
  return new TubeGeometry(new CatmullRomCurve3(points), 64, radius, 8);
};

const Duct: React.FC<{ sec: number }> = ({ sec }) => {
  const geometry = useMemo(() => pathGeometry(1, 0.07, 0), []);
  const glow = Math.max(
    windowed(sec, cue("duct"), cue("dodge")),
    windowed(sec, cue("emergency"), cue("inject")),
  );

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        color="#7fd8ff"
        emissive="#7fd8ff"
        emissiveIntensity={0.2 + glow * 0.8}
        transparent
        opacity={cutaway(sec) * 0.6}
        depthWrite={false}
      />
    </mesh>
  );
};

const Oil: React.FC<{ sec: number }> = ({ sec }) => {
  const progress = oilProgress(sec);
  const geometry = useMemo(() => pathGeometry(progress, 0.05, 0), [progress]);
  const opacity = 1 - ramp(sec, cue("thievesQ"), 0.5);
  if (progress <= 0 || opacity <= 0) {
    return null;
  }

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        color="#ffb300"
        emissive="#ff9000"
        emissiveIntensity={0.9}
        transparent
        opacity={opacity}
      />
    </mesh>
  );
};

// Aceitera: su boquilla sube hasta el agujero
const OilCan: React.FC<{ sec: number }> = ({ sec }) => {
  const visible = windowed(sec, cue("inject") - 0.5, cue("thievesQ"), 0.4);
  if (visible <= 0) {
    return null;
  }

  return (
    <group
      position={[HOLE[0], BODY_BOTTOM - 0.05 - (1 - visible) * 2, HOLE[2]]}
    >
      <mesh position={[0, -0.55, 0]}>
        <cylinderGeometry args={[0.035, 0.09, 1.1, 14]} />
        <meshStandardMaterial color="#b9c4cf" />
      </mesh>
      <mesh position={[0, -1.7, 0]}>
        <cylinderGeometry args={[0.1, 0.8, 1.2, 28]} />
        <meshStandardMaterial color="#c0392b" roughness={0.4} />
      </mesh>
    </group>
  );
};

const Needle: React.FC<{ sec: number }> = ({ sec }) => {
  const visible = windowed(sec, cue("needle") - 0.6, cue("free"), 0.4);
  const progress = needleProgress(sec);
  const geometry = useMemo(
    () => pathGeometry(progress, 0.032, TAIL_LENGTH),
    [progress],
  );
  if (visible <= 0) {
    return null;
  }
  const flash = windowed(sec, cue("wall"), cue("wall") + 0.5, 0.1);
  const tip = CHANNEL.getPoint(Math.max(0.01, progress));

  return (
    <group position={[0, (visible - 1) * 4, 0]}>
      <mesh geometry={geometry}>
        <meshStandardMaterial color="#e8eef4" roughness={0.2} metalness={0.3} />
      </mesh>
      {flash > 0 ? (
        <mesh position={[tip.x, tip.y, tip.z]} scale={0.05 + flash * 0.13}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshStandardMaterial
            color="#ffd400"
            emissive="#ff8a00"
            emissiveIntensity={1.6}
            transparent
            opacity={flash}
          />
        </mesh>
      ) : null}
    </group>
  );
};

// Alambre de ladrón: primero se acerca al agujero y luego se dobla sin entrar
const Wire: React.FC<{ sec: number }> = ({ sec }) => {
  const visible = Math.max(
    windowed(sec, cue("wire") - 0.2, cue("pause") - 0.3, 0.35),
    windowed(sec, cue("simpleWire"), cue("tinyAgain") - 0.3, 0.35),
  );
  const bend = ramp(sec, cue("bends"), 1.7) * (sec > cue("simpleWire") ? 1 : 0);
  const geometry = useMemo(() => {
    const points: Vector3[] = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const x = HOLE[0] + Math.sin(Math.PI * t) * bend * 2.1;
      const z = HOLE[2] + Math.sin(Math.PI * t * 2) * bend * 0.5;
      points.push(new Vector3(x, BODY_BOTTOM - 0.1 - (1 - t) * 6.5, z));
    }
    return new TubeGeometry(new CatmullRomCurve3(points), 96, 0.055, 8);
  }, [bend]);
  if (visible <= 0) {
    return null;
  }

  return (
    <mesh geometry={geometry} position={[0, (visible - 1) * 3, 0]}>
      <meshStandardMaterial color="#e0532f" roughness={0.45} />
    </mesh>
  );
};

export const DrainChannel: React.FC = () => {
  const sec = useSec();

  return (
    <group>
      <Duct sec={sec} />
      <Oil sec={sec} />
      <OilCan sec={sec} />
      <Needle sec={sec} />
      <Wire sec={sec} />
    </group>
  );
};
