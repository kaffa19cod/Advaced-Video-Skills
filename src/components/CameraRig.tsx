import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { getCameraPose } from "../camera";
import { useSec } from "../timing";

export const CameraRig: React.FC = () => {
  const sec = useSec();
  const camera = useThree((state) => state.camera);

  useLayoutEffect(() => {
    const { position, target } = getCameraPose(sec);
    camera.position.set(position[0], position[1], position[2]);
    camera.lookAt(target[0], target[1], target[2]);
    camera.updateMatrixWorld();
  }, [camera, sec]);

  return null;
};
