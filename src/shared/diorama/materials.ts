import * as THREE from "three";
import { PALETTE } from "./palette";

type MatOptions = {
  rim?: number;
  rimColor?: string;
  roughness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  map?: THREE.Texture | null;
  transparent?: boolean;
  opacity?: number;
  fog?: boolean;
};

const cache = new Map<string, THREE.MeshStandardMaterial>();

// Material estándar con borde cálido (fresnel): el contraluz recorta el contorno en naranja
export const dioramaMat = (color: string, options: MatOptions = {}) => {
  const {
    rim = 0.9,
    rimColor = PALETTE.warm,
    roughness = 0.85,
    emissive = "#000000",
    emissiveIntensity = 1,
    map = null,
    transparent = false,
    opacity = 1,
    fog = true,
  } = options;
  const key = [color, rim, rimColor, roughness, emissive, emissiveIntensity, map ? map.uuid : "", transparent, opacity, fog].join("|");
  const cached = cache.get(key);
  if (cached) {
    return cached;
  }
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0,
    emissive,
    emissiveIntensity,
    map,
    transparent,
    opacity,
    fog,
  });
  if (rim > 0) {
    const rimRgb = new THREE.Color(rimColor);
    material.onBeforeCompile = (shader) => {
      shader.uniforms.rimColor = { value: rimRgb };
      shader.uniforms.rimStrength = { value: rim };
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nuniform vec3 rimColor;\nuniform float rimStrength;",
        )
        .replace(
          "#include <emissivemap_fragment>",
          [
            "#include <emissivemap_fragment>",
            "float rimF = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);",
            "totalEmissiveRadiance += rimColor * pow(rimF, 4.0) * rimStrength * 0.55;",
          ].join("\n"),
        );
    };
    material.customProgramCacheKey = () => `rim-${rim}-${rimColor}`;
  }
  cache.set(key, material);
  return material;
};

const textureCache = new Map<string, THREE.CanvasTexture>();

// Textura procedural en un canvas, creada una sola vez por clave
export const canvasTexture = (
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) => {
  const cached = textureCache.get(key);
  if (cached) {
    return cached;
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  draw(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  textureCache.set(key, texture);
  return texture;
};

// Resplandor radial para el sol, focos y brillos
export const glowTexture = () =>
  canvasTexture("glow", 256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.2, "rgba(255,255,255,0.55)");
    g.addColorStop(0.5, "rgba(255,255,255,0.15)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
