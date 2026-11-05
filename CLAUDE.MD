# Videos de ingeniería

Videos explicativos en español con Remotion, sincronizados con una narración, para el canal **@cerebroen70**. Cuando un video muestre el nombre del canal, usa siempre ese.

## Estilos

Todos los videos comparten: formato vertical 1080×1920 a 30 fps para YouTube Shorts, TikTok y Facebook, y duración tomada del audio.

Cada video usa uno de los estilos siguientes. Usa el **técnico** salvo que se pida otro, y pueden añadirse más en `src/shared/<estilo>/`.

### Técnico (por defecto)

Código en `src/shared/schematic/`; ejemplo en `src/videos/boiler/`.

- Un solo corte técnico en 2D, en SVG, que la cámara recorre sin cortes con paneos y zooms sincronizados.
- Fondo casi negro hacia azul marino, suelo con trama de puntos y concreto gris.
- Tubos blancos con marcas de flujo, agua azul cobalto, agua caliente roja y líneas de nivel verdes.
- Títulos cortos en mayúsculas en Archivo, que entran letra por letra con la palabra que los nombra. Los términos clave aparecen primero en contorno y luego se rellenan.

### Ilustrado

Código en `src/shared/illustrated/`; ejemplo en `src/videos/mochila-ilustrado/`.

- Ilustración 2D en SVG con degradados, brillos y partículas sobre fondo azul noche.
- Muchos planos cortos a pantalla completa (unos 3 a 5 segundos cada uno), uno por idea.
- Subtítulos palabra por palabra en Montserrat, con las palabras clave enmarcadas y datos en cápsulas (`DataPill`).

### 3D

Código en `src/shared/components/`; ejemplos en `src/videos/braess/`, `src/videos/candado/` y `src/videos/mochila/`.

- Escena de React Three Fiber con cámara por tomas y etiquetas amarillas (`#ffd400`) ancladas a los objetos.

## Fórmula narrativa

Cada video sigue el orden **Problema → Pieza → Nombre técnico**:

1. Problema: un gancho sorprendente y la situación que hay que resolver.
2. Pieza: se muestra, pieza por pieza, lo que explica el problema.
3. Nombre técnico: el concepto se nombra al final, cuando ya se entendió.

La fórmula es solo una guía interna. Nunca debe aparecer en pantalla: ni indicadores de etapa, ni rótulos con esas palabras. Tampoco se muestran otras instrucciones de producción; en pantalla va solo lo que le sirve al espectador.

## Estructura

- `src/shared/schematic/`, `src/shared/illustrated/` y `src/shared/components/`: base de cada estilo.
- `src/shared/timing.ts`: tiempos comunes (`useSec`, `ramp`, `windowed`).
- `src/videos/<tema>/`: lo propio de cada video (`MainScene.tsx`, `audio.json`, `timing.ts`, `camera.ts`, `titles.ts`, `scenes/`).
- `public/<tema>/audio.mp3`: la narración.
- `src/Root.tsx`: una `<Composition>` por video, con su propio `id`.

Si el video incluye un guion con indicaciones visuales, síguelas y sincronízalas con el audio. Usa como ejemplo el video del estilo elegido. No cambies el comportamiento de `src/shared/` sin comprobar que los videos existentes siguen renderizando igual.

## Flujo para un video nuevo

1. Copia el audio a `public/<tema>/audio.mp3`.
2. Transcribe:
   ```bash
   python scripts/transcribe.py public/<tema>/audio.mp3 src/videos/<tema>/audio.json --prompt "Términos del tema"
   ```
3. Corrige nombres propios en `audio.json` y añade en `cues` los momentos clave, con el segundo exacto de cada palabra.
4. Crea la escena en el estilo elegido: cada toma, animación, título o subtítulo se sincroniza con `cue("nombre")`, nunca con segundos escritos a mano.
5. Registra la composición en `src/Root.tsx`.
6. Comprueba con `npx tsc --noEmit` y `npx eslint src`, y revisa fotogramas sueltos en los momentos clave.
7. Renderiza con `npx remotion render <Id>`.

## Reglas técnicas

- Anima solo con `useCurrentFrame()` (vía `useSec()`); `useFrame()` de R3F está prohibido.
- `tsconfig` usa `lib: es2015`: evita `Object.entries`, `Object.values` y `Array.includes`.
- El render por línea de comandos usa OpenGL `angle`, ya configurado en `remotion.config.ts`.
- En el estilo ilustrado solo un plano se monta a la vez, así que cada plano puede definir sus propios degradados y filtros SVG. En el técnico todo convive en un mismo SVG: usa IDs de degradado únicos.
