// Genera el sitio estático de ecoems.net en dist/ y una vista previa autocontenida en vista-previa/.
import { compartir } from "./src/compartir.mjs";
import { ANIOS_RESULTADOS, metaResultados } from "./src/resultados.mjs";
import { mkdirSync, writeFileSync, readFileSync, rmSync, existsSync, cpSync } from "node:fs";
import { createHash } from "node:crypto";
import { documento, SITIO } from "./src/plantilla.mjs";
import { IMAGENES } from "./src/imagenes.mjs";
import { promptsImagenes } from "./src/prompts-imagenes.mjs";
import { relacionadas } from "./src/relacionadas.mjs";
import { bloqueVideo, videoLd, videoPorRuta, miniatura } from "./src/videos.mjs";
import { grafo } from "./src/grafo.mjs";
import { llmsTxt } from "./src/llms.mjs";
import * as inicio from "./src/paginas/inicio.mjs";
import * as aciertos from "./src/paginas/aciertos.mjs";
import * as escuela from "./src/paginas/escuela.mjs";
import * as proceso from "./src/paginas/proceso.mjs";
import * as herramientas from "./src/paginas/herramientas.mjs";
import * as sinexamen from "./src/paginas/sinexamen.mjs";
import * as videos from "./src/paginas/videos.mjs";
import { datosMapaSin } from "./src/sinexamen.mjs";

const PAGINAS = [inicio, proceso, aciertos, escuela, herramientas, sinexamen, videos].flatMap((m) => m.paginas());
const css = readFileSync(new URL("./src/estilos.css", import.meta.url), "utf8");
const js = readFileSync(new URL("./src/app.js", import.meta.url), "utf8");
const ver = createHash("sha1").update(css + js).digest("hex").slice(0, 8);
const min = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s+/g, "\n").replace(/\n{2,}/g, "\n");

rmSync("dist", { recursive: true, force: true });
rmSync("vista-previa", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });
mkdirSync("vista-previa", { recursive: true });

writeFileSync("dist/estilos.css", min(css));
// app.js minificado con esbuild si está instalado (npm i); si no, se publica tal cual.
let jsMin = js;
try { const { transformSync } = await import("esbuild"); jsMin = transformSync(js, { minify: true, target: "es2019" }).code; } catch { console.log("Aviso: esbuild no instalado; app.js sin minificar."); }
writeFileSync("dist/app.js", jsMin);
if (existsSync("src/fuentes")) cpSync("src/fuentes", "dist/fuentes", { recursive: true });
if (existsSync("src/img")) cpSync("src/img", "dist/img", { recursive: true });
if (existsSync("src/vendor")) cpSync("src/vendor", "dist/vendor", { recursive: true });
// Códigos postales de la ZMVM con coordenadas aproximadas (GeoNames, CC BY 4.0) para "Prepas cerca de mí".
{
  const filas = ["parte1", "parte2", "parte3"].map((f) => readFileSync(`src/datos/cp/${f}.txt`, "utf8").trim()).join(";");
  const municipios = readFileSync("src/datos/cp/municipios.txt", "utf8").trim().split(";").map((x) => { const [e, n] = x.split("|"); return `${n}, ${e === "09" ? "CDMX" : "Edomex"}`; });
  mkdirSync("dist/datos", { recursive: true });
  writeFileSync("dist/datos/sin-examen.json", JSON.stringify(datosMapaSin()));
  writeFileSync("dist/datos/cp-zmvm.json", JSON.stringify({ fuente: "GeoNames (CC BY 4.0), coordenadas aproximadas", m: municipios, c: filas }));
}

const imgsDePagina = {};
// Entrada de sitemap de video, solo para las páginas de visualización /videos/<slug>/.
const xmlEsc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function videoXml(ruta) {
  const v = videoPorRuta(ruta);
  if (!v) return "";
  const [, mm = 0, ss = 0] = /PT(?:(\d+)M)?(?:(\d+)S)?/.exec(v.dur).map((x) => +x || 0);
  return `<video:video><video:thumbnail_loc>${SITIO.dominio}${miniatura(v)}</video:thumbnail_loc><video:title>${xmlEsc(v.titulo)}</video:title><video:description>${xmlEsc(v.desc)}</video:description><video:player_loc>https://www.youtube.com/embed/${v.id}</video:player_loc><video:duration>${mm * 60 + ss}</video:duration><video:publication_date>${v.fecha}</video:publication_date><video:family_friendly>yes</video:family_friendly></video:video>`;
}
// lastmod real por página: huella del contenido; si cambia, la fecha pasa a hoy (hora de CDMX). Se guarda en src/datos/lastmod.json.
const HOY_MX = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(new Date());
const RUTA_LASTMOD = "src/datos/lastmod.json";
const lastmodPrev = existsSync(RUTA_LASTMOD) ? JSON.parse(readFileSync(RUTA_LASTMOD, "utf8")) : {};
const lastmod = {};
const huella = (t) => createHash("sha1").update(t.replace(/<time [^>]*>[^<]*<\/time>/g, "").replace(/\?v=[\w.-]+/g, "")).digest("hex").slice(0, 16);
for (const p of PAGINAS) {
  // Enlaces relacionados con anchor de palabra clave, antes de las preguntas frecuentes (o al final).
  const rel = relacionadas(p.META.ruta);
  const crudo = p.cuerpo();
  const iFaq = crudo.indexOf('<section class="seccion seccion-faq"');
  const extra = bloqueVideo(p.META.ruta) + compartir(p.META.ruta, p.META.titulo) + (rel || "");
  const cuerpoHtml = !extra ? crudo : iFaq >= 0 ? crudo.slice(0, iFaq) + extra + "\n" + crudo.slice(iFaq) : crudo + extra;
  // Imagen para compartir (Open Graph): la del hero de la página si ya existe su versión JPG.
  const heroM = /class="cabecera-fig"><img [^>]*src="\/img\/([^"]+)\.webp"/.exec(cuerpoHtml) ?? (p.META.ruta === "/" ? [null, "portada-papa-e-hija-revisan-aciertos"] : null);
  const og = heroM && existsSync(`src/img/og/${heroM[1]}.jpg`) ? `/img/og/${heroM[1]}.jpg` : undefined;
  {
    const h = huella(p.META.titulo + "|" + p.META.descripcion + "|" + cuerpoHtml);
    const ant = lastmodPrev[p.META.ruta];
    lastmod[p.META.ruta] = ant && ant.h === h ? ant : { h, iso: HOY_MX };
  }
  const comun = { titulo: p.META.titulo, descripcion: p.META.descripcion, ruta: p.META.ruta, cuerpo: cuerpoHtml, jsonld: [grafo(p.META.ruta, [...p.jsonld(), ...videoLd(p.META.ruta)])], seccion: p.seccion, og };
  const destino = p.META.ruta === "/" ? "dist/index.html" : `dist${p.META.ruta}index.html`;
  mkdirSync(destino.replace(/index\.html$/, ""), { recursive: true });
  const html = documento({ ...comun, css: { href: `/estilos.css?v=${ver}` }, js: { src: `/app.js?v=${ver}` } });
  writeFileSync(destino, html);
  imgsDePagina[p.META.ruta] = [...new Set([...html.matchAll(/<img [^>]*src="\/img\/([^"]+\.webp)"/g)].map((m) => m[1]))];
  const nombre = p.META.ruta === "/" ? "inicio" : p.META.ruta.replace(/\//g, "-").replace(/^-|-$/g, "");
  writeFileSync(`vista-previa/${nombre}.html`, documento({ ...comun, css: { inline: css }, js: { inline: js }, fragmento: true, nombreCorto: p.nombreCorto }));
}

// Favicons para Google (múltiplo de 48 px), navegadores e iOS.
cpSync("src/favicon", "dist", { recursive: true });
// Archivos que van tal cual en la raíz (p. ej. sitemap-prueba.xml, generado por Victor con una app externa para probar en Search Console).
if (existsSync("src/raiz")) cpSync("src/raiz", "dist", { recursive: true });
writeFileSync("dist/site.webmanifest", JSON.stringify({ name: "ecoems.net", short_name: "ecoems.net", icons: [{ src: "/favicon-192x192.png", sizes: "192x192", type: "image/png" }, { src: "/favicon-512x512.png", sizes: "512x512", type: "image/png" }], theme_color: "#0B7A60", background_color: "#ffffff", display: "browser" }));
// favicon.svg (opción A: «e» con punto amarillo, trazos de Archivo Black) vive en src/favicon/.
writeFileSync("dist/.htaccess", readFileSync("src/htaccess.txt", "utf8"));
if (existsSync("src/og-ecoems-net.png")) { mkdirSync("dist/img", { recursive: true }); cpSync("src/og-ecoems-net.png", "dist/img/og-ecoems-net.png"); }
writeFileSync(
  "dist/404.html",
  documento({
    titulo: "Página no encontrada | ecoems.net", descripcion: "Esta página no existe.", ruta: "/404.html", jsonld: [], seccion: "",
    css: { href: `/estilos.css?v=${ver}` }, js: { src: `/app.js?v=${ver}` },
    cuerpo: `<section class="cabecera-pagina"><div class="contenedor"><h1>No encontramos esta página</h1><p class="lead">Puede que la dirección haya cambiado. Prueba con la <a href="/">portada</a>, la <a href="/aciertos/">tabla de aciertos</a> o la <a href="/escuelas/">lista de escuelas</a>.</p></div></section>`,
  }).replace('content="index, follow, max-image-preview:large"', 'content="noindex"'),
);
// IndexNow (Bing, Yandex, Seznam…): archivo de clave en la raíz.
export const INDEXNOW_KEY = "6573ccf8a71e37569db6b94154a2a6e4";
writeFileSync(`dist/${INDEXNOW_KEY}.txt`, INDEXNOW_KEY);
writeFileSync("dist/llms.txt", llmsTxt(PAGINAS));
writeFileSync("dist/ads.txt", "google.com, pub-0969997097193265, DIRECT, f08c47fec0942fa0\n");
writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\nDisallow: /datos/resultados/\n\nSitemap: ${SITIO.dominio}/sitemap.xml\nSitemap: ${SITIO.dominio}/sitemap-indice.xml\n`);
writeFileSync(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${PAGINAS.map((p) => `  <url><loc>${SITIO.dominio}${p.META.ruta}</loc><lastmod>${lastmod[p.META.ruta].iso}</lastmod>${(imgsDePagina[p.META.ruta] ?? []).map((f) => `<image:image><image:loc>${SITIO.dominio}/img/${f}</image:loc></image:image>`).join("")}${videoXml(p.META.ruta)}</url>`).join("\n")}\n</urlset>\n`,
);

// Resultados por folio (Gaceta de ECOEMS): paquetes por prefijo + catálogo de claves para el buscador de /resultados/.
for (const { anio } of ANIOS_RESULTADOS) {
  const meta = metaResultados(anio);
  if (!meta) continue;
  mkdirSync(`dist/datos/resultados/${anio}`, { recursive: true });
  cpSync(`src/datos/resultados/${anio}/f`, `dist/datos/resultados/${anio}/f`, { recursive: true });
  writeFileSync(`dist/datos/resultados/${anio}/meta.json`, JSON.stringify(meta));
}

// Sitemaps divididos (guía y herramientas / escuelas) con índice: segunda vía de descubrimiento para Search Console.
{
  const hoy = new Date().toISOString().slice(0, 10);
  const urlXml = (p) => `  <url><loc>${SITIO.dominio}${p.META.ruta}</loc><lastmod>${lastmod[p.META.ruta].iso}</lastmod></url>`;
  const set = (lista) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${lista.map(urlXml).join("\n")}\n</urlset>\n`;
  const esc = PAGINAS.filter((p) => p.META.ruta.startsWith("/escuelas/"));
  const gen = PAGINAS.filter((p) => !p.META.ruta.startsWith("/escuelas/"));
  writeFileSync("dist/sitemap-guia.xml", set(gen));
  writeFileSync("dist/sitemap-escuelas.xml", set(esc));
  writeFileSync(RUTA_LASTMOD, JSON.stringify(Object.fromEntries(Object.entries(lastmod).sort()), null, 0).replace(/},"/g, '},\n"') + "\n");
  writeFileSync("dist/sitemap-indice.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[["guia", gen], ["escuelas", esc]].map(([n, l]) => `  <sitemap><loc>${SITIO.dominio}/sitemap-${n}.xml</loc><lastmod>${l.map((p) => lastmod[p.META.ruta].iso).sort().at(-1)}</lastmod></sitemap>`).join("\n")}\n</sitemapindex>\n`);
}

// Listado de imágenes para que Victor las genere.
const md = [
  "# Imágenes de ecoems.net",
  "",
  "Formato .webp, sin año ni fecha en la imagen ni en el nombre. Guardar en `src/img/` con el nombre exacto.",
  "",
  ...promptsImagenes(IMAGENES).map((x) => ({ ...IMAGENES[x.id], prompt: x.prompt })).flatMap((im) => [
    `## ${im.archivo}`,
    `- Tamaño: ${im.ancho} × ${im.alto} px`,
    `- Dónde va: ${im.uso}`,
    `- Title: ${im.title}`,
    `- Alt: ${im.alt}`,
    `- Descripción: ${im.descripcion}`,
    `- Prompt: ${im.prompt}`,
    "",
  ]),
].join("\n");
writeFileSync("imagenes-pendientes.md", md);
writeFileSync("prompts-imagenes.json", JSON.stringify(promptsImagenes(IMAGENES), null, 1));

console.log(`Listo: ${PAGINAS.length} página(s), ${Object.keys(IMAGENES).length} imágenes registradas.`);
