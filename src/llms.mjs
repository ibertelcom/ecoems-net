// /llms.txt: resumen del sitio para modelos de lenguaje (formato llmstxt.org). Se genera con los títulos y
// descripciones reales de las páginas, así que nunca dice algo que el sitio no diga. 22-dic-2026.
import { SITIO } from "./plantilla.mjs";
import { SISTEMAS } from "./sinexamen.mjs";

const PROCESO = ["/que-es-ecoems/", "/mi-derecho-mi-lugar/", "/modalidades/", "/llave-mx/", "/registro/", "/correo/", "/fechas/", "/preinscripciones/", "/examen/", "/resultados/", "/no-quede/", "/como-elegir-opciones/", "/preguntas-frecuentes/"];
const HERRAMIENTAS = ["/aciertos/", "/calculadora/", "/comparador/", "/armar-opciones/", "/prepas-cerca-de-mi/", "/mapa/"];
const VIDEOS_R = ["/videos/", "/videos/que-es-ecoems/", "/videos/modalidades/", "/videos/aciertos-por-escuela/", "/videos/calculadora-de-aciertos/", "/videos/prepas-cerca-de-mi/", "/videos/como-elegir-opciones/", "/videos/prepas-sin-examen/", "/videos/llave-mx/", "/videos/no-quede/"];
const HUBS = ["/escuelas/", "/escuelas/prepas-unam/", "/escuelas/cch-unam/", "/escuelas/vocacionales-ipn/", "/escuelas/sin-examen/", ...Object.values(SISTEMAS).map((s) => s.ruta)];

export function llmsTxt(paginas) {
  const por = new Map(paginas.map((p) => [p.META.ruta, p.META]));
  const linea = (r) => { const m = por.get(r); return m ? `- [${m.titulo.replace(/ \| ecoems\.net$/, "")}](${SITIO.dominio}${r}): ${m.descripcion}` : null; };
  const bloque = (rs) => [...new Set(rs)].map(linea).filter(Boolean).join("\n");
  const fichas = paginas.filter((p) => p.META.ruta.startsWith("/escuelas/") && !HUBS.includes(p.META.ruta)).length;
  return `# ecoems.net

> Guía independiente y gratuita para papás y aspirantes de la Ciudad de México y el Estado de México sobre el ingreso al bachillerato público: el proceso Mi Derecho, Mi Lugar, el examen ECOEMS (UNAM e IPN) y las escuelas sin examen. No es un sitio oficial: el registro, el examen y los resultados oficiales están solo en https://www.miderechomilugar.gob.mx/.

Los aciertos mínimos por escuela salen de la Gaceta Electrónica de Resultados de Mi Derecho, Mi Lugar; los planteles sin examen, del buscador oficial de opciones educativas del proceso 2026. Cada página indica su fuente y su fecha de actualización. Cuando una fecha del año en curso aún no se publica, el sitio lo dice y muestra la del año anterior como referencia.

## El proceso
${bloque(PROCESO)}

## Datos y herramientas
${bloque(HERRAMIENTAS)}

## Videos (serie «El ECOEMS paso a paso», con transcripción)
${bloque(VIDEOS_R)}

## Escuelas por sistema
${bloque(HUBS)}

Además hay ${fichas} fichas de plantel (una URL por escuela, en ${SITIO.dominio}/escuelas/<plantel>/) con dirección, mapa, carreras y, en las escuelas con examen, los aciertos de los últimos tres procesos. Lista completa: ${SITIO.dominio}/sitemap-indice.xml

## Optional
- [Contacto y quiénes somos](${SITIO.dominio}/contacto/): equipo que revisa los datos y cómo reportar un error.
- [examenes.lat](https://examenes.lat/): simuladores y guías de estudio del mismo equipo.
- [ECOEMS.app](https://ecoems.app/): diagnóstico gratis y seguimiento del avance del aspirante.
`;
}
