import { DoubleSide } from "three";
import { Ball, Box, Cyl, Ink, P, Sign, textTexture, Toon, type V3 } from "./kit";

export type Mood = "calm" | "sleep" | "shock" | "worried" | "smile" | "half";

export type Look = {
  shirt: string;
  stripe?: string;
  cap: string;
  hair?: string;
  braid?: boolean;
  badge?: boolean;
  mustache?: boolean;
};

export const ANITA: Look = { shirt: P.teal, stripe: P.cream, cap: P.orange, hair: "#9a9aa6", braid: true, badge: true };
export const NOVATO: Look = { shirt: "#f2c230", cap: P.green, hair: "#4a3020" };

const badgeTex = () =>
  textTexture("badge30", {
    w: 256,
    h: 256,
    round: true,
    bg: "#f6d27a",
    border: "#b5832a",
    lines: [
      { text: "30", color: "#6b3f12", size: 110, y: 110 },
      { text: "AÑOS", color: "#6b3f12", size: 46, y: 185 },
    ],
  });

// Ojo de caricatura: blanco grande + pupila; `lid` 0 abierto, 1 cerrado
const Eye: React.FC<{ x: number; lid: number; look: [number, number]; big: number }> = ({ x, lid, look, big }) => {
  if (lid > 0.85) {
    return (
      <mesh position={[x, 0.02, 0.305]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.09, 0.016, 6, 16, Math.PI]} />
        <meshBasicMaterial color={P.ink} />
      </mesh>
    );
  }
  return (
    <group position={[x, 0.03, 0.3]}>
      <mesh scale={[1, 1.15 * big, 0.35]}>
        <sphereGeometry args={[0.11, 20, 14]} />
        <meshBasicMaterial color="#ffffff" />
        <Ink t={0.012} />
      </mesh>
      <mesh position={[look[0] * 0.035, look[1] * 0.035, 0.035]} scale={[1, 1.1, 0.4]}>
        <sphereGeometry args={[0.052, 14, 10]} />
        <meshBasicMaterial color={P.ink} />
      </mesh>
      <mesh position={[look[0] * 0.035 + 0.018, look[1] * 0.035 + 0.025, 0.06]}>
        <sphereGeometry args={[0.014, 8, 6]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {lid > 0.05 ? (
        // párpado: caja color piel que baja desde arriba
        <mesh position={[0, 0.13 - lid * 0.12, 0.02]}>
          <boxGeometry args={[0.25, 0.14 + lid * 0.04, 0.06]} />
          <Toon color={P.skin2} />
        </mesh>
      ) : null}
    </group>
  );
};

// Personaje cabeza-cubo sentado (origen en el asiento). Mira hacia +X.
export const Driver: React.FC<{
  p?: V3;
  ry?: number;
  look: Look;
  mood?: Mood;
  sec: number;
  seed?: number;
  arms?: "wheel" | "rest" | "fold";
  gaze?: [number, number];
  scale?: number;
  headOnly?: boolean;
}> = ({ p = [0, 0, 0], ry = Math.PI / 2, look, mood = "calm", sec, seed = 0, arms = "rest", gaze = [0, 0], scale = 1, headOnly }) => {
  const blinkPhase = (sec * 0.6 + seed * 0.37) % 3.2;
  const blink = blinkPhase < 0.1 ? 1 : 0;
  const lid = mood === "sleep" ? 1 : mood === "half" ? 0.55 : blink ? 0.95 : 0;
  const big = mood === "shock" ? 1.25 : 1;
  const breathe = mood === "sleep" ? Math.sin(sec * 2.2 + seed) * 0.015 : Math.sin(sec * 1.5 + seed) * 0.006;
  const nod = mood === "sleep" ? 0.12 + Math.sin(sec * 1.1 + seed) * 0.04 : 0;
  return (
    <group position={p} rotation={[0, ry, 0]} scale={scale}>
      {/* torso */}
      <group position={[0, 0.42 + breathe, 0]} visible={!headOnly}>
        <mesh castShadow>
          <cylinderGeometry args={[0.27, 0.3, 0.62, 20]} />
          <Toon color={look.shirt} />
          <Ink t={0.018} />
        </mesh>
        {look.stripe
          ? [-0.14, 0.02, 0.18].map((y) => (
              <mesh key={y} position={[0, y, 0]}>
                <cylinderGeometry args={[0.288 - y * 0.03, 0.29 - y * 0.03, 0.07, 20]} />
                <Toon color={look.stripe as string} />
              </mesh>
            ))
          : null}
        {look.badge ? <Sign p={[0.12, 0.05, 0.29]} r={[0, 0.2, 0]} w={0.2} h={0.2} tex={badgeTex()} transparent /> : null}
      </group>
      {/* piernas (sentado) */}
      {headOnly ? null : <>
      <Box p={[-0.11, 0.1, 0.22]} s={[0.16, 0.16, 0.5]} c={P.navy} ink={0.012} />
      <Box p={[0.11, 0.1, 0.22]} s={[0.16, 0.16, 0.5]} c={P.navy} ink={0.012} />
      {/* brazos */}
      {arms === "wheel" ? (
        <>
          <Box p={[-0.3, 0.55, 0.22]} r={[-0.9, 0.2, 0]} s={[0.12, 0.12, 0.45]} c={look.shirt} ink={0.012} />
          <Box p={[0.3, 0.55, 0.22]} r={[-0.9, -0.2, 0]} s={[0.12, 0.12, 0.45]} c={look.shirt} ink={0.012} />
          <Ball p={[-0.25, 0.68, 0.42]} r={0.07} c={P.skin} ink={0.01} />
          <Ball p={[0.25, 0.68, 0.42]} r={0.07} c={P.skin} ink={0.01} />
        </>
      ) : arms === "fold" ? (
        <Box p={[0, 0.4, 0.27]} s={[0.56, 0.13, 0.14]} c={look.shirt} ink={0.012} />
      ) : (
        <>
          <Box p={[-0.33, 0.35, 0.05]} r={[0.2, 0, 0.1]} s={[0.12, 0.42, 0.12]} c={look.shirt} ink={0.012} />
          <Box p={[0.33, 0.35, 0.05]} r={[0.2, 0, -0.1]} s={[0.12, 0.42, 0.12]} c={look.shirt} ink={0.012} />
        </>
      )}
      </>}
      {/* cabeza cubo */}
      <group position={[0, 1.0 + breathe, 0]} rotation={[nod, 0, mood === "sleep" ? 0.1 : 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.6, 0.56, 0.58]} />
          <Toon color={P.skin} />
          <Ink t={0.02} />
        </mesh>
        <Eye x={-0.13} lid={lid} look={gaze} big={big} />
        <Eye x={0.13} lid={lid} look={gaze} big={big} />
        {/* cejas */}
        <Box
          p={[-0.13, 0.19 + (mood === "shock" ? 0.04 : 0), 0.3]}
          r={[0, 0, mood === "worried" ? -0.35 : mood === "half" ? 0.15 : 0]}
          s={[0.13, 0.03, 0.02]}
          c={look.hair ?? P.ink}
          ink={0}
        />
        <Box
          p={[0.13, 0.19 + (mood === "shock" ? 0.04 : 0), 0.3]}
          r={[0, 0, mood === "worried" ? 0.35 : mood === "half" ? -0.15 : 0]}
          s={[0.13, 0.03, 0.02]}
          c={look.hair ?? P.ink}
          ink={0}
        />
        {/* nariz */}
        <Box p={[0, -0.05, 0.3]} s={[0.07, 0.08, 0.06]} c={P.skin2} ink={0} />
        {/* boca */}
        {mood === "shock" ? (
          <Ball p={[0, -0.17, 0.295]} r={0.05} c="#6a2630" s={[1, 1.3, 0.3]} ink={0} />
        ) : mood === "sleep" ? (
          <Ball p={[0.03, -0.16, 0.295]} r={0.03} c="#6a2630" s={[1, 0.8 + 0.4 * Math.sin(sec * 2.2 + seed), 0.3]} ink={0} />
        ) : (
          <mesh position={[0, mood === "worried" ? -0.2 : -0.15, 0.3]} rotation={[0, 0, mood === "worried" ? 0 : Math.PI]}>
            <torusGeometry args={[0.065, 0.014, 6, 16, Math.PI]} />
            <meshBasicMaterial color={P.ink} />
          </mesh>
        )}
        {look.mustache ? <Box p={[0, -0.1, 0.31]} s={[0.2, 0.05, 0.03]} c={look.hair ?? P.ink} ink={0} /> : null}
        {/* mejillas */}
        <mesh position={[-0.22, -0.1, 0.292]}>
          <circleGeometry args={[0.045, 14]} />
          <meshBasicMaterial color="#f29a86" side={DoubleSide} />
        </mesh>
        <mesh position={[0.22, -0.1, 0.292]}>
          <circleGeometry args={[0.045, 14]} />
          <meshBasicMaterial color="#f29a86" side={DoubleSide} />
        </mesh>
        {/* pelo a los lados y atrás */}
        {look.hair ? (
          <>
            <Box p={[0, 0.12, -0.27]} s={[0.62, 0.36, 0.08]} c={look.hair} ink={0.012} />
            <Box p={[-0.3, 0.12, -0.1]} s={[0.04, 0.3, 0.3]} c={look.hair} ink={0} />
            <Box p={[0.3, 0.12, -0.1]} s={[0.04, 0.3, 0.3]} c={look.hair} ink={0} />
          </>
        ) : null}
        {look.braid ? (
          <>
            <Ball p={[0, -0.12, -0.36]} r={0.08} c={look.hair as string} ink={0.012} />
            <Ball p={[0, -0.26, -0.37]} r={0.07} c={look.hair as string} ink={0.012} />
            <Ball p={[0, -0.38, -0.36]} r={0.06} c={look.hair as string} ink={0.012} />
          </>
        ) : null}
        {/* gorra */}
        <Box p={[0, 0.33, -0.02]} s={[0.64, 0.14, 0.62]} c={look.cap} ink={0.016} />
        <Box p={[0, 0.28, 0.38]} s={[0.6, 0.04, 0.26]} c={look.cap} ink={0.012} />
        <Cyl p={[0, 0.41, 0]} r1={0.04} h={0.03} c={P.white} ink={0} />
      </group>
    </group>
  );
};

// Volante de camión grande
export const Wheel: React.FC<{ p: V3; r?: V3; turn?: number }> = ({ p, r = [0, 0, 0], turn = 0 }) => (
  <group position={p} rotation={r}>
    <group rotation={[0, 0, turn]}>
      <mesh>
        <torusGeometry args={[0.24, 0.035, 10, 32]} />
        <Toon color={P.ink} />
      </mesh>
      <Box s={[0.46, 0.04, 0.03]} c={P.ink} ink={0} />
      <Cyl rot={[Math.PI / 2, 0, 0]} r1={0.06} h={0.05} c="#44404c" ink={0} />
    </group>
  </group>
);
