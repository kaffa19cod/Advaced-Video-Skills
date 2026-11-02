# Videos de ingeniería

Videos explicativos en español con Remotion y React Three Fiber, sincronizados con una narración.

## Estilo

- Formato vertical 1080×1920 a 30 fps, para YouTube Shorts, TikTok y Facebook.
- Fondo oscuro y escena 3D.
- Etiquetas amarillas (`#ffd400`) ancladas a los objetos 3D, con el nombre técnico en letra pequeña.
- La duración del video sale del audio.

## Fórmula narrativa

Cada video sigue el orden **Problema → Pieza → Nombre técnico**:

1. Problema: un gancho sorprendente y la situación que hay que resolver.
2. Pieza: se construye en 3D, pieza por pieza, lo que explica el problema.
3. Nombre técnico: el concepto se nombra al final, cuando ya se entendió.

La fórmula es solo una guía interna. Nunca debe aparecer en pantalla: ni indicadores de etapa, ni rótulos con esas palabras. Tampoco se muestran otras instrucciones de producción; en pantalla va solo lo que le sirve al espectador.

## Estructura

- `src/shared/`: código para cualquier tema (cámara por tomas, tiempos, etiquetas, piezas, tanques, título).
- `src/videos/<tema>/`: lo propio de cada video (`MainScene.tsx`, `audio.json`, `timing.ts`, `camera.ts`, `labels.ts`, `components/`).
- `public/<tema>/audio.mp3`: la narración.
- `src/Root.tsx`: una `<Composition>` por video, con su propio `id`.

Usa `src/videos/braess/` como ejemplo. No cambies el comportamiento de `src/shared/` sin comprobar que los videos existentes siguen renderizando igual.

## Flujo para un video nuevo

1. Copia el audio a `public/<tema>/audio.mp3`.
2. Transcribe:
   ```bash
   python scripts/transcribe.py public/<tema>/audio.mp3 src/videos/<tema>/audio.json --prompt "Términos del tema"
   ```
3. Corrige nombres propios en `audio.json` y añade en `cues` los momentos clave, con el segundo exacto de cada palabra.
4. Crea la escena: toda animación, toma de cámara y etiqueta se sincroniza con `cue("nombre")`, nunca con segundos escritos a mano.
5. Registra la composición en `src/Root.tsx`.
6. Comprueba con `npx tsc --noEmit` y `npx eslint src`, y revisa fotogramas sueltos en los momentos clave.
7. Renderiza con `npx remotion render <Id>`.

## Reglas técnicas

- Anima solo con `useCurrentFrame()` (vía `useSec()`); `useFrame()` de R3F está prohibido.
- `tsconfig` usa `lib: es2015`: evita `Object.entries`, `Object.values` y `Array.includes`.
- El render por línea de comandos usa OpenGL `angle`, ya configurado en `remotion.config.ts`.
