import { PALETTE } from "../../../shared/diorama/palette";

// Luz de atardecer: sol cálido bajo detrás del sujeto y relleno verde azulado
export const SunsetLights: React.FC<{
  sun: [number, number, number];
  target?: [number, number, number];
  intensity?: number;
  shadowSize?: number;
}> = ({ sun, target = [0, 0, 0], intensity = 1.5, shadowSize = 12 }) => (
  <>
    <hemisphereLight args={["#4f8f94", PALETTE.shadowDeep, 1.6]} />
    <ambientLight intensity={0.12} color="#6fd3d8" />
    <directionalLight
      position={sun}
      intensity={intensity}
      color="#ffad57"
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-shadowSize}
      shadow-camera-right={shadowSize}
      shadow-camera-top={shadowSize}
      shadow-camera-bottom={-shadowSize}
      shadow-camera-near={1}
      shadow-camera-far={120}
      shadow-bias={-0.0006}
    >
      <object3D attach="target" position={target} />
    </directionalLight>
    {/* relleno frío suave desde el lado de la cámara */}
    <directionalLight position={[6, 4, 12]} intensity={0.6} color="#6fb8bd" />
  </>
);
