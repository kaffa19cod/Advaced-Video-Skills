const BACKGROUND = "#0b1118";
const SHADOW_RANGE = 26;

type EnvironmentProps = {
  // El sol acompaña a la zona activa para que las sombras caigan dentro de su cámara
  shadowCenterX?: number;
  shadowCenterZ?: number;
  groundCenterZ?: number;
  // Sin suelo cuando la cámara también mira el objeto desde abajo
  ground?: boolean;
};

export const Environment: React.FC<EnvironmentProps> = ({
  shadowCenterX = 0,
  shadowCenterZ = 0,
  groundCenterZ = 0,
  ground = true,
}) => (
  <>
    <color attach="background" args={[BACKGROUND]} />
    <fog attach="fog" args={[BACKGROUND, 60, 140]} />
    <ambientLight intensity={0.9} />
    <hemisphereLight args={["#bcd8ff", "#1a2230", 0.7]} />
    <directionalLight
      position={[shadowCenterX - 14, 28, shadowCenterZ + 12]}
      intensity={2.4}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-SHADOW_RANGE}
      shadow-camera-right={SHADOW_RANGE}
      shadow-camera-top={SHADOW_RANGE}
      shadow-camera-bottom={-SHADOW_RANGE}
      shadow-camera-far={90}
    >
      <object3D attach="target" position={[shadowCenterX, 0, shadowCenterZ]} />
    </directionalLight>
    {ground ? (
      <>
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, groundCenterZ]}
          receiveShadow
        >
          <planeGeometry args={[320, 320]} />
          <meshStandardMaterial color="#121a23" roughness={1} />
        </mesh>
        <gridHelper
          args={[320, 160, "#1f2c3a", "#18222d"]}
          position={[0, 0.01, groundCenterZ]}
        />
      </>
    ) : null}
  </>
);
