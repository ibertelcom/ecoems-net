// Serie de YouTube «El ECOEMS paso a paso» (canal ECOEMS app). Regla de Victor (30-nov-2026):
// nunca iframe directo; miniatura local + botón, y el reproductor youtube-nocookie se carga al hacer clic.
// La tabla «Publicados» del doc claude/ecoems-net-videos-youtube-serie-ecoems-paso-a-paso-2026-12-01.md manda.
import { SITIO } from "./plantilla.mjs";
import { TRANSCRIPCIONES } from "./datos/transcripciones.mjs";

// ruta → video. fecha = publicación en YouTube (hora CDMX).
export const VIDEOS = {
  "/que-es-ecoems/": { slug: "que-es-ecoems", n: 1, id: "yDJoHatY6mg", dur: "PT3M47S", fecha: "2026-12-02T19:00:00-06:00",
    titulo: "¿Qué es el ECOEMS y cómo funciona Mi Derecho, Mi Lugar? Guía completa para papás",
    desc: "Tepo 🐰 explica el proceso completo para entrar a la prepa pública en la CDMX y el Edomex: qué es Mi Derecho, Mi Lugar, qué es el examen ECOEMS, qué escuelas piden examen y cuáles no, los 6 pasos del proceso y los 3 errores más comunes de las familias." },
  "/modalidades/": { slug: "modalidades", n: 2, id: "B7ujhpdOjTA", dur: "PT2M52S", fecha: "2026-12-02T19:00:00-06:00",
    titulo: "Modalidad 1, 2 o 3 en Mi Derecho, Mi Lugar: ¿cuál conviene a tu hijo?",
    desc: "Las tres modalidades del registro de Mi Derecho, Mi Lugar explicadas: cuántas opciones se eligen en cada una, qué pasa si no alcanza lugar en la UNAM o el IPN y cuál conviene según lo que quiere tu hijo." },
  "/aciertos/": { slug: "aciertos-por-escuela", n: 3, id: "YzJG1DpUqvY", dur: "PT2M43S", fecha: "2026-12-02T19:00:00-06:00",
    titulo: "¿Cuántos aciertos pide cada prepa, CCH y Voca en el ECOEMS? Tabla UNAM e IPN explicada",
    desc: "Cómo se forman los aciertos que pide cada escuela de la UNAM y del IPN, cómo leer la tabla de aciertos de ecoems.net y cuántos aciertos recomienda sacar Tepo 🐰 para tener margen." },
  "/calculadora/": { slug: "calculadora-de-aciertos", n: 4, id: "B_kuvSITBuI", dur: "PT2M31S", fecha: "2026-12-04T19:00:00-06:00",
    titulo: "¿A qué prepa le alcanza a tu hijo con lo que sabe hoy? Calculadora de aciertos ECOEMS",
    desc: "Cómo usar la calculadora de aciertos de ecoems.net: de dónde sacar sus aciertos, cómo se reacomodan las 31 escuelas de la UNAM y el IPN y cómo leer los grupos «le alcanza con margen», «justo le alcanza» y «le faltan aciertos»." },
  "/prepas-cerca-de-mi/": { slug: "prepas-cerca-de-mi", n: 5, id: "oC91s8mVLgg", dur: "PT2M38S", fecha: "2026-12-07T19:15:00-06:00",
    titulo: "Preparatorias cerca de mí: prepas, CCH, Vocas y escuelas sin examen por código postal",
    desc: "Paso a paso de Prepas cerca de mí en ecoems.net: las 4 preguntas, cómo leer la lista por distancia y aciertos, las escuelas sin examen cerca de tu casa y cómo pasar la lista a tus opciones." },
  "/como-elegir-opciones/": { slug: "como-elegir-opciones", n: 6, id: "1iM7H4HvZc0", dur: "PT2M36S", fecha: "2026-12-09T19:00:00-06:00",
    titulo: "Cómo elegir y ordenar las opciones del ECOEMS para no quedarte en una escuela que no quieres",
    desc: "Cómo se asigna el lugar en Mi Derecho, Mi Lugar, la regla para ordenar las opciones según los aciertos de tu hijo y cómo armar la lista en ecoems.net con Armar mis opciones." },
  "/escuelas/sin-examen/": { slug: "prepas-sin-examen", n: 7, id: "Hhdi4_opRr8", dur: "PT2M44S", fecha: "2026-12-11T19:00:00-06:00",
    titulo: "Prepas sin examen en CDMX y Edomex: CONALEP, Colegio de Bachilleres, CETIS, CBTIS, IEMS y más",
    desc: "Cómo se entra a una prepa sin examen en Mi Derecho, Mi Lugar y qué ofrece cada opción: CONALEP, Colegio de Bachilleres (Bacho), CETIS y CBTIS, IEMS y Preparatorias Oficiales del Edomex, y cómo encontrar la tuya cerca de casa." },
  "/llave-mx/": { slug: "llave-mx", n: 8, id: "1qAicEZ4tmk", dur: "PT2M41S", fecha: "2026-12-14T19:00:00-06:00",
    titulo: "Llave MX para Mi Derecho, Mi Lugar: qué es la cuenta Llave y cómo crearla sin errores",
    desc: "Qué es la Llave MX (la «llave del aspirante»), qué datos tener a la mano, a nombre de quién se crea, los errores más comunes y qué hacer si olvidaste la contraseña." },
  "/no-quede/": { slug: "no-quede", n: 10, id: "kTdeKC8kM14", dur: "PT2M13S", fecha: "2026-12-14T19:00:00-06:00",
    titulo: "No quedé en el ECOEMS: qué hacer, registro extemporáneo y escuelas con lugares disponibles",
    desc: "Qué hacer si no quedaste en la prepa: cómo confirmar el resultado, qué cambia según la modalidad, el registro extemporáneo, los lugares que ofrece cada escuela sin examen e intentarlo de nuevo." },
};

export const miniatura = (v) => `/img/videos/serie-ecoems-${String(v.n).padStart(2, "0")}.webp`;
// Página de visualización propia de cada video (2-ene-2027): Google solo indexa videos que son lo principal
// de su página («El vídeo no está en una página de visualización» en Search Console). Las guías siguen con
// la miniatura clicable y enlazan aquí; el VideoObject vive solo en la página del video.
export const rutaVideo = (v) => `/videos/${v.slug}/`;
export const SERIE = Object.entries(VIDEOS).map(([guia, v]) => ({ ...v, guia })).sort((a, b) => a.n - b.n);
export const videoPorRuta = (ruta) => SERIE.find((v) => rutaVideo(v) === ruta);

export function bloqueVideo(ruta) {
  const v = VIDEOS[ruta];
  if (!v) return "";
  return `
<section class="seccion seccion-video" aria-labelledby="t-video">
  <div class="contenedor contenedor-angosto">
    <h2 id="t-video">Te lo explica Tepo 🐰 en video</h2>
    <div class="video-yt" data-id="${v.id}" data-n="${v.n}">
      <button type="button" class="video-yt-btn" aria-label="Reproducir el video: ${v.titulo}">
        <img src="${miniatura(v)}" alt="${v.titulo} (video ${v.n} de la serie El ECOEMS paso a paso)" width="1280" height="720" loading="lazy" decoding="async">
        <span class="video-yt-play" aria-hidden="true"></span>
      </button>
    </div>
    <p class="video-yt-nota">Video ${v.n} de la serie «El ECOEMS paso a paso» del canal ECOEMS app (<a href="${rutaVideo(v)}">ver el video con su transcripción</a> o <a href="https://www.youtube.com/watch?v=${v.id}" rel="noopener" target="_blank">verlo en YouTube</a>). El video carga solo cuando lo reproduces. ecoems.net y ECOEMS.app no son sitios oficiales; el registro se hace solo en miderechomilugar.gob.mx.</p>
  </div>
</section>
`;
}

// Solo en las páginas /videos/<slug>/.
export function videoLd(ruta) {
  const v = videoPorRuta(ruta);
  if (!v) return [];
  return [{
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.titulo,
    description: v.desc,
    thumbnailUrl: [`${SITIO.dominio}${miniatura(v)}`],
    uploadDate: v.fecha,
    duration: v.dur,
    embedUrl: `https://www.youtube.com/embed/${v.id}`,
    url: `https://www.youtube.com/watch?v=${v.id}`,
    inLanguage: "es-MX",
    isPartOf: { "@type": "CreativeWorkSeries", name: "El ECOEMS paso a paso" },
    publisher: { "@type": "Organization", name: "ECOEMS app", url: "https://ecoems.app/" },
    transcript: (TRANSCRIPCIONES[v.n] ?? []).map(([, t]) => t).join(" "),
  }];
}
