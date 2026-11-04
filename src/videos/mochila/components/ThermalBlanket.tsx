import { useEffect, useMemo } from "react";
import { interpolateColors, random } from "remotion";
import { BufferAttribute, PlaneGeometry } from "three";
import { FluidTank } from "../../../shared/components/FluidTank";
import { ramp, useSec, windowed } from "../../../shared/timing";
import {
  bodyHeat,
  COMPARE_X,
  HEAT_UNIT,
  PERSON_Z,
  TANK_CAPACITY,
} from "../layout";
import { cue } from "../timing";

const SHEET_WIDTH = 7;
const SHEET_HEIGHT = 4.8;
const WRAP_RADIUS = 1.35;
const WRAP_ANGLE = Math.PI * 1.85;
const HEAT_PARTICLES = 20;

// Hoja arrugada que se abre detrás de la persona y luego se enrolla a su alrededor
const Sheet: React.FC<{ sec: number }> = ({ sec }) => {
  const open = ramp(sec, cue("sheet"), 1.6);
  const wrap = ramp(sec, cue("wrap"), 1);
  const geometry = useMemo(() => {
    const plane = new PlaneGeometry(1, 1, 44, 14);
    const positions = plane.getAttribute("position") as BufferAttribute;
    for (let i = 0; i < positions.count; i++) {
      const u = positions.getX(i) + 0.5;
      const v = positions.getY(i) + 0.5;
      const crinkle =
        Math.sin(u * 37 + v * 11) * 0.05 + Math.sin(u * 13 - v * 23) * 0.07;
      const flatX = (u - 0.5) * SHEET_WIDTH * open;
      const flatY = 0.3 + v * SHEET_HEIGHT * open;
      const flatZ = -1.6 + crinkle;
      const angle = (u - 0.5) * WRAP_ANGLE;
      const radius = WRAP_RADIUS + crinkle;
      const wrapX = Math.sin(angle + Math.PI) * radius;
      const wrapY = 0.2 + v * 3.3;
      const wrapZ = Math.cos(angle + Math.PI) * radius;
      positions.setXYZ(
        i,
        flatX + (wrapX - flatX) * wrap,
        flatY + (wrapY - flatY) * wrap,
        flatZ + (wrapZ - flatZ) * wrap,
      );
    }
    plane.computeVertexNormals();
    return plane;
  }, [open, wrap]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  if (open <= 0) {
    return null;
  }

  return (
    <mesh geometry={geometry} castShadow>
      <meshStandardMaterial
        color="#e8eef5"
        roughness={0.22}
        metalness={0.35}
        emissive="#a9b6c4"
        emissiveIntensity={0.28}
        side={2}
        transparent
        opacity={1 - wrap * 0.35}
      />
    </mesh>
  );
};

// Muñeco azul cuando tiene frío, naranja cuando recupera el calor
const Figure: React.FC<{ sec: number }> = ({ sec }) => {
  const heat = bodyHeat(sec);
  const color = interpolateColors(
    heat,
    [12, 26, 40],
    ["#6fa8e8", "#c6c9c4", "#ff9d52"],
  );
  const glow = windowed(sec, cue("oven"), cue("bills") + 0.5, 0.3);

  return (
    <group>
      {[-0.3, 0.3].map((x) => (
        <mesh key={x} position={[x, 0.75, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.17, 1.5, 12]} />
          <meshStandardMaterial color="#3a4755" />
        </mesh>
      ))}
      <mesh position={[0, 2.2, 0]} castShadow>
        <capsuleGeometry args={[0.55, 1, 8, 20]} />
        <meshStandardMaterial
          color={color}
          emissive="#ff6a1f"
          emissiveIntensity={glow * 0.8}
          roughness={0.7}
        />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.72, 2.3, 0]}
          rotation={[0, 0, side * 0.12]}
          castShadow
        >
          <cylinderGeometry args={[0.14, 0.13, 1.4, 10]} />
          <meshStandardMaterial color={color} roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, 3.75, 0]} castShadow>
        <sphereGeometry args={[0.48, 24, 18]} />
        <meshStandardMaterial
          color={color}
          emissive="#ff6a1f"
          emissiveIntensity={glow * 0.5}
          roughness={0.6}
        />
      </mesh>
    </group>
  );
};

// Sin manta el calor se escapa; con ella 9 de cada 10 partículas rebotan hacia el cuerpo
const HeatParticles: React.FC<{ sec: number }> = ({ sec }) => {
  const shown = windowed(sec, cue("noHeat"), cue("bills"), 0.4);
  if (shown <= 0 || (sec >= cue("thin") && sec < cue("mirror") - 0.2)) {
    return null;
  }
  const wrapped = ramp(sec, cue("wrap"), 1) > 0.7;
  const particles = [];
  for (let i = 0; i < HEAT_PARTICLES; i++) {
    const angle = random(`ha${i}`) * Math.PI * 2;
    const y = 1 + random(`hy${i}`) * 2.8;
    const t = (sec * 0.8 + random(`ht${i}`)) % 1;
    const escapes = !wrapped || i % 10 === 0;
    const radius = escapes
      ? 0.65 + t * 4
      : 0.65 + (1 - Math.abs(t * 2 - 1)) * 0.65;
    particles.push(
      <mesh
        key={i}
        position={[Math.cos(angle) * radius, y, Math.sin(angle) * radius]}
        scale={0.075}
      >
        <sphereGeometry args={[1, 10, 8]} />
        <meshStandardMaterial
          color={escapes ? "#ff5a3c" : "#ffb020"}
          emissive={escapes ? "#ff5a3c" : "#ffb020"}
          emissiveIntensity={1.3}
          transparent
          opacity={shown * (escapes ? 1 - t : 1)}
        />
      </mesh>,
    );
  }
  return <group>{particles}</group>;
};

const Tanks: React.FC<{ sec: number }> = ({ sec }) => {
  const reveal = windowed(sec, cue("hypothermia") - 0.3, cue("thin"), 0.3);
  const others = windowed(sec, cue("hunger") - 0.3, cue("thin"), 0.3);
  const heat = bodyHeat(sec);

  return (
    <group>
      <FluidTank
        x={-3.2}
        z={0}
        value={heat}
        capacity={TANK_CAPACITY}
        unitHeight={HEAT_UNIT}
        color={interpolateColors(heat, [12, 40], ["#6fa8e8", "#ff5a3c"])}
        reveal={reveal}
      />
      <FluidTank
        x={3.1}
        z={0}
        value={36}
        capacity={TANK_CAPACITY}
        unitHeight={HEAT_UNIT}
        color="#ffb020"
        reveal={others}
      />
      <FluidTank
        x={4.9}
        z={0}
        value={28}
        capacity={TANK_CAPACITY}
        unitHeight={HEAT_UNIT}
        color="#35a7ff"
        reveal={others}
      />
    </group>
  );
};

// Comparaciones a escala: cabello frente a lámina y cartera frente a paquete
const Comparisons: React.FC<{ sec: number }> = ({ sec }) => {
  const hair = windowed(sec, cue("thin") - 0.5, cue("mirror"), 0.3);
  const wallet = windowed(sec, cue("smallPack") - 0.4, cue("oven"), 0.3);

  return (
    <group position={[COMPARE_X, 0, 0]}>
      {hair > 0 ? (
        <group position={[0, 1.7, 0]} scale={hair}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.7, 0.7, 7, 28]} />
            <meshStandardMaterial color="#3b2a1e" roughness={0.6} />
          </mesh>
          {/* Cabello ≈ 70 micras y lámina ≈ 12 micras: misma proporción en 3D */}
          <mesh position={[0, -1.25, 0]}>
            <boxGeometry args={[6, 0.24, 2]} />
            <meshStandardMaterial
              color="#e8eef5"
              roughness={0.2}
              metalness={0.3}
              emissive="#a9b6c4"
              emissiveIntensity={0.3}
            />
          </mesh>
        </group>
      ) : null}
      {wallet > 0 ? (
        <group position={[0, 0.6, 0]} scale={wallet}>
          <mesh position={[-1.2, 0, 0]} castShadow>
            <boxGeometry args={[1.9, 1.3, 0.3]} />
            <meshStandardMaterial color="#6d4426" roughness={0.75} />
          </mesh>
          <mesh position={[1.1, -0.15, 0]} rotation={[0, -0.15, 0]} castShadow>
            <boxGeometry args={[1.3, 0.95, 0.16, 6, 4, 1]} />
            <meshStandardMaterial
              color="#e8eef5"
              roughness={0.2}
              metalness={0.3}
              emissive="#a9b6c4"
              emissiveIntensity={0.3}
            />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

export const ThermalBlanket: React.FC = () => {
  const sec = useSec();
  if (sec < cue("back") - 1 || sec > cue("bills") + 0.3) {
    return null;
  }

  return (
    <group position={[0, 0, PERSON_Z]}>
      <Figure sec={sec} />
      <Sheet sec={sec} />
      <HeatParticles sec={sec} />
      <Tanks sec={sec} />
      <Comparisons sec={sec} />
    </group>
  );
};
