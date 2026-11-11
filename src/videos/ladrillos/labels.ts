import type { Phrase, TechName } from "../../shared/maqueta/Labels";
import { w } from "./timing";

// [palabra de inicio, palabra en que se quita, texto, ¿fallo?]
const P = (from: number, to: number, text: string, fail = false): Phrase => ({
  at: w(from),
  until: w(to) - 0.08,
  text,
  fail,
});

// Solo las frases que cargan el sentido; en rojo las que dicen lo que sale mal
export const PHRASES: Phrase[] = [
  P(0, 8, "¿para qué los agujeros?"),
  P(11, 15, "macizo se raja", true),
  P(17, 22, "no son para varilla"),
  P(23, 27, "demasiado chicos", true),
  P(27, 32, "barro y agua"),
  P(32, 35, "llenas un molde"),
  P(35, 39, "ya tienes un bloque"),
  P(40, 42, "está blando", true),
  P(42, 47, "lo dejas secar"),
  P(48, 56, "la orilla se encoge", true),
  P(56, 60, "el centro sigue mojado"),
  P(61, 65, "se agrieta", true),
  P(66, 73, "huecos de lado a lado"),
  P(73, 80, "el aire seca el centro"),
  P(86, 88, "toca hornearlo"),
  P(92, 97, "más de mil grados"),
  P(97, 105, "cinco veces tu cocina"),
  P(110, 117, "el calor tarda", true),
  P(118, 122, "se cuece parejo"),
  P(123, 126, "menos combustible"),
  P(127, 133, "lo que nadie nota"),
  P(136, 142, "macizo y rajado", true),
  P(142, 145, "se tira entero", true),
  P(147, 154, "la grieta se queda ahí"),
  P(155, 158, "sigue sirviendo"),
  P(159, 162, "menos barro"),
  P(164, 166, "pesa menos"),
  P(170, 176, "cientos de veces al día"),
  P(176, 180, "falta el muro"),
  P(181, 185, "una capa de mezcla"),
  P(186, 189, "un ladrillo"),
  P(189, 191, "otra capa"),
  P(192, 197, "lo empujan de lado"),
  P(197, 203, "las hileras se resbalan", true),
  P(205, 209, "golpea el ladrillo"),
  P(210, 216, "la mezcla sube"),
  P(218, 226, "tapones de cemento"),
  P(227, 231, "como clavar dos tablas"),
  P(239, 243, "por eso los agujeros"),
  P(245, 251, "el muro se traba"),
  P(255, 259, "no le quitan fuerza"),
  P(259, 262, "se la dan"),
  P(263, 266, "has construido"),
  P(268, 275, "mándaselo"),
  P(275, 278, "¿para ahorrar barro?"),
];

// Nombre técnico: aparece cuando la voz lo dice y se queda hasta el final de la frase
export const NAMES: TechName[] = [
  { at: w(83), until: w(85) - 0.05, text: "ladrillo\nperforado" },
  { at: w(234), until: w(237) - 0.05, text: "llave del\nmortero" },
  { at: w(266), until: w(268) - 0.05, text: "ladrillo\nperforado" },
];
