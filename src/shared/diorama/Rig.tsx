import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { PerspectiveCamera, Vector3 } from "three";
import type { Pose, V3 } from "./math";

// Coloca la cámara del lienzo en la pose del fotograma actual
export const Rig: React.FC<{ pose: Pose }> = ({ pose }) => {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const invalidate = useThree((state) => state.invalidate);
  const { p, l, fov } = pose;

  useLayoutEffect(() => {
    camera.position.set(p[0], p[1], p[2]);
    camera.fov = fov ?? 34;
    camera.near = 0.05;
    camera.far = 600;
    camera.updateProjectionMatrix();
    camera.lookAt(l[0], l[1], l[2]);
    camera.updateMatrixWorld();
    invalidate();
  }, [camera, invalidate, p, l, fov]);

  return null;
};

const projector = new PerspectiveCamera(34, 9 / 16, 0.05, 600);
const projected = new Vector3();

// Píxel de pantalla de un punto 3D con la misma cámara que dibuja el lienzo
export const project = (
  point: V3,
  pose: Pose,
  width: number,
  height: number,
): { x: number; y: number; front: boolean } => {
  projector.fov = pose.fov ?? 34;
  projector.aspect = width / height;
  projector.position.set(pose.p[0], pose.p[1], pose.p[2]);
  projector.lookAt(pose.l[0], pose.l[1], pose.l[2]);
  projector.updateProjectionMatrix();
  projector.updateMatrixWorld();
  projected.set(point[0], point[1], point[2]).project(projector);
  return {
    x: (projected.x * 0.5 + 0.5) * width,
    y: (-projected.y * 0.5 + 0.5) * height,
    front: projected.z < 1,
  };
};
