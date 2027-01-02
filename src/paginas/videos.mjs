// Páginas de visualización de la serie «El ECOEMS paso a paso» (2-ene-2027).
// Cada video tiene su propia página cuyo propósito principal es ver ESE video (requisito de Google para
// indexarlo): el reproductor va arriba, a su tamaño real y cargado desde el inicio (Google no detecta un
// reproductor que aparece hasta hacer clic en una miniatura). Excepción acordada a la regla de la miniatura
// clicable del 30-nov, solo en estas páginas. Debajo: descripción corta, transcripción plegada y enlaces.
import { SITIO } from "../plantilla.mjs";
import { migas, paginaLd } from "../componentes.mjs";
import { SERIE, rutaVideo, miniatura } from "../videos.mjs";
import { TRANSCRIPCIONES } from "../datos/transcripciones.mjs";

const ACT = { iso: "2027-01-02", texto: "2 de enero de 2027" };
const dur = (iso) => { const m = /PT(?:(\d+)M)?(?:(\d+)S)?/.exec(iso); return `${+(m[1] ?? 0)}:${String(+(m[2] ?? 0)).padStart(2, "0")}`; };
const NOMBRE_GUIA = {
  "/que-es-ecoems/": "Qué es el ECOEMS", "/modalidades/": "Modalidades 1, 2 y 3", "/aciertos/": "Aciertos por escuela (UNAM e IPN)",
  "/calculadora/": "Calculadora de aciertos", "/prepas-cerca-de-mi/": "Prepas cerca de mí", "/como-elegir-opciones/": "Cómo elegir y ordenar las opciones",
  "/escuelas/sin-examen/": "Prepas sin examen", "/llave-mx/": "Llave MX para Mi Derecho, Mi Lugar", "/no-quede/": "No quedé: qué hacer",
};
// Título SEO de cada página de video (≤ 60 caracteres antes de «| ecoems.net»).
const TITULO = {
  1: "¿Qué es el ECOEMS y Mi Derecho, Mi Lugar? Video para papás",
  2: "Modalidad 1, 2 o 3 en Mi Derecho, Mi Lugar: video explicado",
  3: "¿Cuántos aciertos pide cada prepa, CCH y Voca? (video)",
  4: "Calculadora de aciertos ECOEMS: cómo usarla (video)",
  5: "Preparatorias cerca de mí: cómo encontrarlas (video)",
  6: "Cómo ordenar las opciones del ECOEMS (video)",
  7: "Prepas sin examen en CDMX y Edomex (video)",
  8: "Llave MX para Mi Derecho, Mi Lugar: cómo crearla (video)",
  10: "No quedé en el ECOEMS: qué hacer ahora (video)",
};
const DESLINDE = `ecoems.net y ECOEMS.app no son sitios oficiales; el registro se hace solo en <a href="https://www.miderechomilugar.gob.mx/" rel="noopener" target="_blank">miderechomilugar.gob.mx</a>.`;

function paginaVideo(v, i) {
  const ruta = rutaVideo(v);
  const ant = SERIE[i - 1], sig = SERIE[i + 1];
  const titulo = `${TITULO[v.n]} | ecoems.net`;
  const m = migas([["Inicio", "/"], ["Videos", "/videos/"], [`Video ${v.n}`, ruta]]);
  const partes = TRANSCRIPCIONES[v.n] ?? [];
  const cuerpo = `
<section class="seccion ver-video" aria-labelledby="t-titulo">
  <div class="contenedor contenedor-angosto">
    ${m.html}
    <h1 id="t-titulo" class="ver-video-h1">${v.titulo}</h1>
    <div class="video-yt video-ver">
      <iframe src="https://www.youtube-nocookie.com/embed/${v.id}?rel=0" title="${v.titulo}" width="1280" height="720" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
    </div>
    <p class="ver-video-meta">Video ${v.n} de la serie «El ECOEMS paso a paso» · ${dur(v.dur)} min · Te lo explica Tepo 🐰 · <a href="https://www.youtube.com/watch?v=${v.id}" rel="noopener" target="_blank">Verlo en YouTube</a></p>
    <p class="ver-video-desc">${v.desc}</p>
    <p class="ver-video-guia">La guía escrita, con tablas y preguntas frecuentes, está en <a href="${v.guia}">${NOMBRE_GUIA[v.guia]}</a>.</p>
    ${partes.length ? `<details class="transcripcion">
      <summary>Leer la transcripción del video</summary>
      ${partes.map(([t, txt]) => `<h2>${t}</h2><p>${txt}</p>`).join("\n      ")}
    </details>` : ""}
    <nav class="serie-nav" aria-label="Más videos de la serie">
      ${ant ? `<a class="serie-ant" href="${rutaVideo(ant)}"><span>Video anterior</span>${ant.titulo}</a>` : ""}
      ${sig ? `<a class="serie-sig" href="${rutaVideo(sig)}"><span>Siguiente video</span>${sig.titulo}</a>` : ""}
    </nav>
    <p class="ver-video-pie"><a href="/videos/">Todos los videos de la serie</a>. ${DESLINDE}</p>
  </div>
</section>`;
  const descripcion = v.desc.length > 158 ? v.desc.slice(0, v.desc.lastIndexOf(" ", 150)).replace(/[,:;]$/, "") + "…" : v.desc;
  return {
    META: { ruta, titulo, descripcion }, ACTUALIZADO: ACT, nombreCorto: `Video ${v.n}`, seccion: "videos",
    cuerpo: () => cuerpo,
    jsonld: () => [paginaLd({ titulo, ruta, descripcion }), m.ld],
  };
}

function hub() {
  const ruta = "/videos/";
  const titulo = "Videos del ECOEMS paso a paso: guía en video para papás | ecoems.net";
  const descripcion = "Serie en video «El ECOEMS paso a paso» con Tepo 🐰: proceso, modalidades, aciertos, prepas cerca de mí, prepas sin examen, Llave MX y qué hacer si no quedó.";
  const m = migas([["Inicio", "/"], ["Videos", ruta]]);
  const cuerpo = `
<section class="cabecera-pagina">
  <div class="contenedor">
    ${m.html}
    <h1>Videos del ECOEMS paso a paso</h1>
    <p class="lead">Una serie corta para papás: Tepo 🐰 explica cada paso del proceso de Mi Derecho, Mi Lugar y cómo usar las herramientas gratis de ecoems.net. Cada video tiene su página con la transcripción completa.</p>
  </div>
</section>
<section class="seccion" aria-label="Lista de videos">
  <div class="contenedor">
    <ol class="lista-videos">
      ${SERIE.map((v) => `<li><a href="${rutaVideo(v)}"><img src="${miniatura(v)}" alt="" width="1280" height="720" loading="lazy" decoding="async"><span class="lv-n">Video ${v.n} · ${dur(v.dur)} min</span><span class="lv-t">${v.titulo}</span></a></li>`).join("\n      ")}
    </ol>
    <p class="ver-video-pie">El video 9, sobre el examen en línea, se publica cuando salga la convocatoria oficial del año. ${DESLINDE}</p>
  </div>
</section>`;
  const lista = { "@context": "https://schema.org", "@type": "ItemList", name: "El ECOEMS paso a paso",
    itemListElement: SERIE.map((v, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITIO.dominio}${rutaVideo(v)}`, name: v.titulo })) };
  return {
    META: { ruta, titulo, descripcion }, ACTUALIZADO: ACT, nombreCorto: "Videos", seccion: "videos",
    cuerpo: () => cuerpo,
    jsonld: () => [paginaLd({ titulo, ruta, descripcion, tipo: "CollectionPage" }), m.ld, lista],
  };
}

export function paginas() {
  return [hub(), ...SERIE.map(paginaVideo)];
}
