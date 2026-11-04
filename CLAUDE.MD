# Videos de ingeniería

Videos explicativos en español con Remotion, sincronizados con una narración.

## Estilo

Los videos nuevos usan el estilo ilustrado, salvo que se pida otro:

- Formato vertical 1080×1920 a 30 fps, para YouTube Shorts, TikTok y Facebook.
- Ilustración 2D en SVG con degradados, brillos y partículas sobre fondo azul noche.
- Muchos planos cortos a pantalla completa (unos 3 a 5 segundos cada uno), uno por idea.
- Subtítulos palabra por palabra en Montserrat en el tercio superior, con las palabras clave enmarcadas.
- Datos técnicos en cápsulas pequeñas (`DataPill`), solo cuando le aportan algo al espectador.
- La duración del video sale del audio.

`braess` y `candado` usan el estilo 3D anterior (React Three Fiber y etiquetas amarillas). `mochila` conserva también esa versión.

## Fórmula narrativa

Cada video sigue el orden **Problema → Pieza → Nombre técnico**:

1. Problema: un gancho sorprendente y la situación que hay que resolver.
2. Pieza: se muestra, pieza por pieza, lo que explica el problema.
3. Nombre técnico: el concepto se nombra al final, cuando ya se entendió.

La fórmula es solo una guía interna. Nunca debe aparecer en pantalla: ni indicadores de etapa, ni rótulos con esas palabras. Tampoco se muestran otras instrucciones de producción; en pantalla va solo lo que le sirve al espectador.

## Estructura

- `src/shared/illustrated/`: base del estilo ilustrado (fondo, planos, subtítulos, cápsulas).
- `src/shared/` y `src/shared/components/`: tiempos y piezas del estilo 3D anterior.
- `src/videos/<tema>/`: lo propio de cada video (`MainScene.tsx`, `audio.json`, `timing.ts`, `scenes/`).
- `public/<tema>/audio.mp3`: la narración.
- `src/Root.tsx`: una `<Composition>` por video, con su propio `id`.

Usa `src/videos/mochila-ilustrado/` como ejemplo. No cambies el comportamiento de `src/shared/` sin comprobar que los videos existentes siguen renderizando igual.

## Flujo para un video nuevo

1. Copia el audio a `public/<tema>/audio.mp3`.
2. Transcribe:
   ```bash
   python scripts/transcribe.py public/<tema>/audio.mp3 src/videos/<tema>/audio.json --prompt "Términos del tema"
   ```
3. Corrige nombres propios en `audio.json` y añade en `cues` los momentos clave, con el segundo exacto de cada palabra.
4. Crea los planos: cada plano, animación, subtítulo y cápsula se sincroniza con `cue("nombre")`, nunca con segundos escritos a mano.
5. Registra la composición en `src/Root.tsx`.
6. Comprueba con `npx tsc --noEmit` y `npx eslint src`, y revisa fotogramas sueltos en los momentos clave.
7. Renderiza con `npx remotion render <Id>`.

## Reglas técnicas

- Anima solo con `useCurrentFrame()` (vía `useSec()`); `useFrame()` de R3F está prohibido.
- `tsconfig` usa `lib: es2015`: evita `Object.entries`, `Object.values` y `Array.includes`.
- El render por línea de comandos usa OpenGL `angle`, ya configurado en `remotion.config.ts`.
- Solo un plano ilustrado se monta a la vez, así que cada plano puede definir sus propios degradados y filtros SVG.
