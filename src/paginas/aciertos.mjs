// Pilar /aciertos/ (tabla completa) + hubs por línea + índice /escuelas/
import { SISTEMAS, POR_SISTEMA } from "../sinexamen.mjs";
import { SISTEMAS_ORDEN } from "./sinexamen.mjs";
import { ESCUELAS, GRUPOS, RESUMEN, PREGUNTAS_EXAMEN, MARGEN_TEPO } from "../datos.mjs";
import { caminosExternos, bloqueDiagnostico } from "../externos.mjs";
import { icono } from "../iconos.mjs";
import { imagen, registrar } from "../imagenes.mjs";
import { SITIO, utm } from "../plantilla.mjs";
import { migas, cabeceraPagina, faqBloque, faqLd, paginaLd, ACTUALIZADO, avisoConvocatoria } from "../componentes.mjs";

const HUB = { enp: "/escuelas/prepas-unam/", cch: "/escuelas/cch-unam/", voca: "/escuelas/vocacionales-ipn/" };

function filaTabla(e) {
  const d = e.a2026 - e.a2025;
  return `<tr data-linea="${e.linea}">
    <th scope="row"><a href="/escuelas/${e.slug}/">${e.comun}</a>${e.comun !== e.oficial ? `<small>${e.oficial}</small>` : ""}</th>
    <td data-v="${e.a2024}">${e.a2024}</td>
    <td data-v="${e.a2025}">${e.a2025}</td>
    <td data-v="${e.a2026}"><b>${e.a2026}</b></td>
    <td data-v="${d}" class="t-cambio ${d > 0 ? "sube" : d < 0 ? "baja" : ""}">${d > 0 ? `+${d}` : d === 0 ? "=" : d}</td>
    <td data-v="${e.meta}" class="t-meta">${e.meta}</td>
    <td class="t-lugar">${e.alcaldia ?? ""}</td>
  </tr>`;
}

function tabla(escuelas, conFiltro) {
  const filtro = conFiltro
    ? `<div class="filtros" role="group" aria-label="Filtrar por tipo de escuela">
        <button type="button" class="filtro" aria-pressed="true" data-filtro="todas">Todas <small>${ESCUELAS.length}</small></button>
        ${GRUPOS.map((g) => `<button type="button" class="filtro" aria-pressed="false" data-filtro="${g.clave}" data-linea="${g.clave}">${g.titulo} <small>${g.escuelas.length}</small></button>`).join("")}
      </div>`
    : "";
  return `${filtro}
  <div class="tabla-envoltura">
    <table class="tabla-aciertos" data-ordenable>
      <caption>Aciertos mínimos de asignación por escuela, de ${PREGUNTAS_EXAMEN} posibles. Toca un encabezado para ordenar.</caption>
      <thead><tr>
        <th scope="col"><button type="button" data-col="0">Escuela</button></th>
        <th scope="col"><button type="button" data-col="1">2024</button></th>
        <th scope="col"><button type="button" data-col="2">2025</button></th>
        <th scope="col" aria-sort="descending"><button type="button" data-col="3">2026</button></th>
        <th scope="col"><button type="button" data-col="4">Cambio</button></th>
        <th scope="col"><button type="button" data-col="5">Tepo 🐰 recomienda 2027</button></th>
        <th scope="col">Alcaldía o municipio</th>
      </tr></thead>
      <tbody>${[...escuelas].sort((a, b) => b.a2026 - a.a2026).map(filaTabla).join("")}</tbody>
    </table>
  </div>`;
}

function dataset(ruta, nombre, descripcion) {
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: nombre,
    description: descripcion,
    url: `${SITIO.dominio}${ruta}`,
    inLanguage: "es-MX",
    dateModified: ACTUALIZADO.iso,
    temporalCoverage: "2024/2026",
    spatialCoverage: "Zona Metropolitana del Valle de México",
    creator: { "@type": "Organization", name: "ecoems.net", url: SITIO.dominio },
    license: "https://creativecommons.org/licenses/by/4.0/",
    isAccessibleForFree: true,
    variableMeasured: ["Aciertos mínimos de asignación 2024", "Aciertos mínimos de asignación 2025", "Aciertos mínimos de asignación 2026", "Tepo recomienda 2027"],
  };
}

function caminos(ruta, campana) {
  return caminosExternos(ruta, campana);
}

// ---------- /aciertos/ ----------
function paginaAciertos() {
  const ruta = "/aciertos/";
  const titulo = "Aciertos ECOEMS 2027 por escuela: lo que pidió la UNAM y el IPN en 2026 | ecoems.net";
  const rango2026 = (l) => { const v = ESCUELAS.filter((e) => e.linea === l).map((e) => e.a2026); return `${Math.min(...v)} a ${Math.max(...v)}`; };
  const descripcion = `ECOEMS 2026: las prepas UNAM pidieron de ${rango2026("enp")} aciertos, los CCH de ${rango2026("cch")} y las vocacionales IPN de ${rango2026("voca")}. Tabla 2024–2026 de las ${ESCUELAS.length} escuelas y meta 2027.`;
  const m = migas([["Inicio", "/"], ["Aciertos por escuela", ruta]]);
  const cch = GRUPOS[1].escuelas.map((e) => e.a2026);
  const voca = GRUPOS[2].escuelas.map((e) => e.a2026);
  const enp = GRUPOS[0].escuelas.map((e) => e.a2026);
  const rango = (a) => `${Math.min(...a)} a ${Math.max(...a)}`;
  const preg = [
    ["¿Cuántos aciertos pide la UNAM en el ECOEMS?",
      `Depende de la escuela. En 2026 las prepas de la UNAM pidieron de ${rango(enp)} aciertos y los CCH de ${rango(cch)}. La más alta fue la ${RESUMEN.mayor.doble}, con ${RESUMEN.mayor.a2026}.`],
    ["¿Cuántos aciertos pide el IPN en el ECOEMS?",
      `En 2026 las vocacionales del IPN pidieron de ${rango(voca)} aciertos. La más alta fue la Voca 9 (CECyT 9), con ${ESCUELAS.find((e) => e.oficial === "CECyT 9").a2026}.`],
    ["¿Qué significan los aciertos de cada escuela?",
      "Son los aciertos del último alumno que alcanzó lugar en esa escuela. No es una calificación mínima fija: depende de cuántos aspirantes la eligieron y de cuántos lugares había ese año."],
    ["¿Cuántos aciertos piden las prepas en 2027?",
      `Todavía no se sabe: se conocen hasta los resultados de agosto de 2027. Como referencia, Tepo 🐰 recomienda los aciertos de 2026 más ${MARGEN_TEPO}.`],
    ["¿De dónde salen estos datos?",
      "De los resultados oficiales del proceso de asignación: COMIPEMS hasta 2024 y Mi Derecho, Mi Lugar desde 2025. Los revisamos cada año cuando se publican."],
  ];
  const cuerpo = `
${cabeceraPagina({
  img: "aciertos-por-escuela-ecoems",
  migasHtml: m.html,
  h1: "Cuántos aciertos pide cada escuela en el ECOEMS 2027",
  lead: `Tabla con los aciertos de 2024, 2025 y 2026 de las ${ESCUELAS.length} prepas, CCH y vocacionales de la UNAM y el IPN, y lo que Tepo 🐰 recomienda para el ECOEMS 2027. Ordénala por año o filtra por tipo de escuela.`,
})}
<section class="seccion seccion-tabla" aria-labelledby="t-tabla">
  <div class="contenedor">
    <h2 id="t-tabla" class="visualmente-oculto">Tabla de aciertos por escuela</h2>
    ${tabla(ESCUELAS, true)}
    <p class="nota-tabla">${icono("aviso", "ico")}<span>Los aciertos no son una calificación mínima fija: son los del último alumno asignado a cada escuela. Cambian cada año según cuántos aspirantes la eligen.</span></p>
    <p class="nota-licencia">Puedes usar o compartir esta tabla citando a ecoems.net como fuente (licencia <a href="https://creativecommons.org/licenses/by/4.0/deed.es" rel="license noopener" target="_blank">CC BY 4.0</a>).</p>
  </div>
</section>
<section class="seccion seccion-blanca" aria-labelledby="t-leer">
  <div class="contenedor rejilla-media">
    <div class="prosa">
      <h2 id="t-leer">Cómo leer los aciertos del ECOEMS</h2>
      <p>El examen ECOEMS tiene ${PREGUNTAS_EXAMEN} preguntas. Con los aciertos de cada aspirante se arma una lista de mayor a menor, y los lugares de cada escuela se asignan en ese orden, respetando las opciones que cada uno puso en su registro.</p>
      <p>Por eso los <b>puntajes del ECOEMS</b> de cada escuela son el resultado de la demanda de ese año. Una prepa muy pedida, como la ${RESUMEN.mayor.doble}, sube; una con más lugares o menos demanda, baja.</p>
      <h3>Qué meta conviene para 2027</h3>
      <p><b>Tepo 🐰 recomienda</b> los aciertos de 2026 más ${MARGEN_TEPO}. De un año a otro casi todas las escuelas se movieron entre 0 y 6 aciertos; ir un poco arriba del último dato reduce el riesgo de quedar fuera por poco.</p>
      <p>Si quieres ver a cuántos aciertos llega tu hijo o hija con lo que sabe hoy, usa la <a href="/calculadora/">calculadora de aciertos</a> o empieza por uno de los caminos de abajo.</p>
    </div>
    <div class="resumen-lineas">
      ${GRUPOS.map((g) => {
        const v = g.escuelas.map((e) => e.a2026);
        return `<a class="resumen-linea" href="${HUB[g.clave]}" data-linea="${g.clave}"><span>${g.titulo}</span><b>${Math.min(...v)}–${Math.max(...v)}</b><small>aciertos en 2026 · ${g.escuelas.length} escuelas</small></a>`;
      }).join("")}
    </div>
  </div>
</section>
<section class="seccion" aria-labelledby="t-unam-ipn">
  <div class="contenedor contenedor-angosto prosa">
    ${avisoConvocatoria("aviso_convocatoria_aciertos")}
    <h2 id="t-unam-ipn">Aciertos UNAM 2026</h2>
    <p>En el ECOEMS 2026 las ${GRUPOS[0].escuelas.length} prepas de la UNAM pidieron de ${rango(enp)} aciertos y los ${GRUPOS[1].escuelas.length} CCH, de ${rango(cch)}:</p>
    <ul class="lista-aciertos">${[...GRUPOS[0].escuelas, ...GRUPOS[1].escuelas].sort((a, b) => b.a2026 - a.a2026).map((e) => `<li><a href="/escuelas/${e.slug}/">${e.comun}</a>: <b>${e.a2026}</b> aciertos</li>`).join("")}</ul>
    <h2 id="t-ipn-2026">Aciertos IPN 2026</h2>
    <p>Las ${GRUPOS[2].escuelas.length} vocacionales del IPN pidieron de ${rango(voca)} aciertos:</p>
    <ul class="lista-aciertos">${[...GRUPOS[2].escuelas].sort((a, b) => b.a2026 - a.a2026).map((e) => `<li><a href="/escuelas/${e.slug}/">${e.comun}</a>: <b>${e.a2026}</b> aciertos</li>`).join("")}</ul>
    <h2 id="t-2025">Aciertos ECOEMS 2025 y 2024</h2>
    <p>Para ver cómo se movieron: en 2025 las prepas de la UNAM pidieron de ${rango(GRUPOS[0].escuelas.map((e) => e.a2025))}, los CCH de ${rango(GRUPOS[1].escuelas.map((e) => e.a2025))} y las vocacionales de ${rango(GRUPOS[2].escuelas.map((e) => e.a2025))}. En 2024, de ${rango(GRUPOS[0].escuelas.map((e) => e.a2024))}, ${rango(GRUPOS[1].escuelas.map((e) => e.a2024))} y ${rango(GRUPOS[2].escuelas.map((e) => e.a2024))}. Los tres años de cada escuela están en la <a href="#t-tabla">tabla de arriba</a>.</p>
  </div>
</section>
${bloqueDiagnostico("aciertos")}
<section class="seccion seccion-estudiar" aria-labelledby="t-alcanza">
  <div class="contenedor contenedor-angosto">
    <h2 id="t-alcanza">¿A cuántos aciertos llega tu hijo o hija con lo que sabe hoy?</h2>
    <p>La tabla te dice a dónde hay que llegar. Para saber dónde está ahora, empieza gratis:</p>
    ${caminos("/aciertos/", "aciertos")}
  </div>
</section>
<div class="anuncio" data-anuncio="aciertos-1" hidden></div>
${faqBloque(preg, "Preguntas sobre los aciertos del ECOEMS")}`;
  return {
    META: { ruta, titulo, descripcion }, ACTUALIZADO, nombreCorto: "Aciertos por escuela", seccion: "escuelas",
    cuerpo: () => cuerpo,
    jsonld: () => [paginaLd({ titulo, ruta, descripcion }), m.ld, dataset(ruta, "Aciertos mínimos de asignación ECOEMS por escuela, 2024–2026", descripcion), faqLd(preg)],
  };
}

// ---------- Hubs por línea ----------
const HUBS = {
  enp: {
    titulo: "Prepas de la UNAM 2027: cuántas hay, aciertos y planteles de la ENP | ecoems.net",
    h1: "Prepas de la UNAM: los 9 planteles de la ENP y sus aciertos",
    lead: "La UNAM tiene 9 prepas de la Escuela Nacional Preparatoria, todas en la Ciudad de México. Aquí ves cuántos aciertos pidió cada una en el ECOEMS, dónde está cada plantel de la Escuela Nacional Preparatoria y qué meta conviene para 2027.",
    intro: "La Escuela Nacional Preparatoria (ENP) es el bachillerato más antiguo de la UNAM. Tiene nueve planteles en la Ciudad de México, que todos conocen como Prepa 1 a Prepa 9. El plan es anual, dura tres años y en sexto año el alumno elige el área de la carrera que le interesa. Quien termina con buen promedio puede seguir a una licenciatura de la UNAM por pase reglamentado.",
    img: ["prepas-unam-estudiantes", "Estudiantes de una prepa de la UNAM en el patio del plantel", "Prepas de la UNAM", "Estudiantes de bachillerato conversando en el patio de un plantel de la Escuela Nacional Preparatoria."],
  },
  cch: {
    titulo: "CCH UNAM 2027: cuántos hay, aciertos y cuál elegir de los 5 planteles | ecoems.net",
    h1: "CCH de la UNAM: los 5 planteles y sus aciertos",
    lead: "Hay 5 CCH de la UNAM: cuatro en la Ciudad de México (Azcapotzalco, Oriente, Sur y Vallejo) y uno en Naucalpan. Aquí ves cuántos aciertos pidió cada uno en el ECOEMS, dónde está y qué meta conviene para 2027.",
    intro: "El Colegio de Ciencias y Humanidades (CCH) es el otro bachillerato de la UNAM. Tiene cinco planteles: cuatro en la Ciudad de México y uno en Naucalpan, Estado de México. Dura seis semestres y su modelo da mucho peso a investigar, leer y escribir. Igual que en la Prepa, quien termina con buen promedio puede seguir a una licenciatura de la UNAM por pase reglamentado.",
    img: ["cch-unam-estudiantes", "Estudiantes de un CCH de la UNAM trabajando en equipo", "CCH de la UNAM", "Estudiantes de bachillerato trabajando en equipo en una explanada con jardineras."],
  },
  voca: {
    titulo: "Vocacionales IPN 2027: cuántas hay, aciertos y carreras de los CECyT | ecoems.net",
    h1: "Vocacionales del IPN: aciertos de cada CECyT y del CET 1",
    lead: "Cuántos aciertos pidió cada vocacional del IPN en el ECOEMS, su área de conocimiento, sus carreras técnicas y la meta que conviene para 2027.",
    intro: "Las vocacionales del Instituto Politécnico Nacional son los CECyT (Centros de Estudios Científicos y Tecnológicos) y el CET 1. Son bachilleratos bivalentes de tres años: al terminar, el alumno tiene su certificado de bachillerato y además una carrera técnica. Cada una pertenece a un área (Físico-Matemáticas, Médico-Biológicas o Sociales y Administrativas) que orienta hacia las licenciaturas del IPN.",
    img: ["vocacionales-ipn-taller", "Estudiantes de una vocacional del IPN en un taller técnico", "Vocacionales del IPN", "Estudiantes de bachillerato tecnológico con bata en un laboratorio o taller."],
  },
};

function paginaHub(g) {
  const h = HUBS[g.clave];
  const ruta = HUB[g.clave];
  const m = migas([["Inicio", "/"], ["Escuelas", "/escuelas/"], [g.titulo, ruta]]);
  const v = g.escuelas.map((e) => e.a2026);
  const mayor = g.escuelas.reduce((a, b) => (b.a2026 > a.a2026 ? b : a));
  const menor = g.escuelas.reduce((a, b) => (b.a2026 < a.a2026 ? b : a));
  const descripcion = `${g.titulo}: aciertos 2024–2026 de ${g.escuelas.length} planteles (de ${Math.min(...v)} a ${Math.max(...v)} en 2026), ubicación y lo que Tepo recomienda para el ECOEMS 2027.`;
  const img = registrar(h.img[0], {
    archivo: `${h.img[0]}.webp`, ancho: 1600, alto: 900, alt: h.img[1], title: h.img[2], descripcion: h.img[3],
    prompt: `Fotografía realista panorámica 16:9. ${h.img[3]} Ciudad de México, luz de mañana. Sin texto legible, sin escudos ni logotipos, sin fechas ni años.`,
    uso: `Hub · ${g.titulo}`,
  });
  const nombres = (l) => l.map((e) => e.comun).join(", ");
  const cdmxN = g.escuelas.filter((e) => !/Naucalpan|Edomex|Estado de México/i.test(e.alcaldia ?? "")).length;
  const CUANTAS = {
    enp: [["¿Cuántas prepas de la UNAM hay?", `La UNAM tiene ${g.escuelas.length} prepas de la Escuela Nacional Preparatoria, todas en la Ciudad de México: ${nombres(g.escuelas)}. Con los 5 CCH suma 14 planteles de bachillerato.`],
      ["¿Cuál es la mejor prepa de la UNAM?", `Todas tienen el mismo plan de estudios y el mismo pase reglamentado a la UNAM. La más pedida por aciertos es ${mayor.doble} (${mayor.a2026} en 2026). La que más conviene es la que le queda cerca y a la que le alcanza con lo que sabe hoy: revísalo en <a href="/prepas-cerca-de-mi/">Prepas cerca de mí</a>.`]],
    cch: [["¿Cuántos CCH hay en la Ciudad de México?", `La UNAM tiene ${g.escuelas.length} CCH: ${cdmxN} en la Ciudad de México y 1 en Naucalpan, Estado de México. Son ${nombres(g.escuelas)}.`],
      ["¿Cuál es el mejor CCH?", `Los ${g.escuelas.length} CCH tienen el mismo plan de estudios y el mismo pase reglamentado a la UNAM. El más pedido por aciertos es ${mayor.doble} (${mayor.a2026} en 2026) y el que pidió menos fue ${menor.doble} (${menor.a2026}). El mejor para tu hijo es el que le queda cerca y le alcanza con lo que sabe hoy.`]],
    voca: [["¿Cuántas vocacionales tiene el IPN?", `El IPN tiene ${g.escuelas.length} escuelas de nivel medio superior en el ECOEMS: los CECyT (vocacionales) y el CET 1. Cada una pertenece a un área: Físico-Matemáticas, Médico-Biológicas o Sociales y Administrativas.`],
      ["¿Cuáles son las mejores vocacionales del IPN?", `Por aciertos, la más pedida es ${mayor.doble} (${mayor.a2026} en 2026). Pero conviene elegir por el área y la carrera técnica que quiere estudiar, y por la distancia: compáralas en el <a href="/comparador/">comparador de escuelas</a>.`]],
  };
  const enCdmx = g.escuelas.filter((e) => !/Naucalpan|Edomex|Estado de México/i.test(e.alcaldia ?? "")).length;
  const lista = (l) => [...l].sort((a, b) => b.a2026 - a.a2026).map((e) => `<a href="/escuelas/${e.slug}/">${e.comun}</a> ${e.a2026}`).join(", ");
  // Respuesta directa (regla RC-T1, OK de Victor 4-dic-2026): la consulta con más impresiones de cada hub en GSC.
  const RESPUESTA = {
    enp: `en el ECOEMS 2026 las ${g.escuelas.length} prepas de la UNAM (Escuela Nacional Preparatoria) pidieron de <b>${Math.min(...v)} a ${Math.max(...v)} aciertos de ${PREGUNTAS_EXAMEN}</b>. La más pedida fue ${mayor.doble}, con ${mayor.a2026}, y la que menos, ${menor.doble}, con ${menor.a2026}. Para el examen 2027, Tepo 🐰 te recomienda sacar al menos ${MARGEN_TEPO} aciertos más de los que pidió la prepa que quieres.`,
    voca: `en el ECOEMS 2026 las ${g.escuelas.length} escuelas del IPN (los CECyT o «Vocas» y el CET 1) pidieron de <b>${Math.min(...v)} a ${Math.max(...v)} aciertos de ${PREGUNTAS_EXAMEN}</b>. La más pedida fue ${mayor.doble}, con ${mayor.a2026}, y la que menos, ${menor.doble}, con ${menor.a2026}. Para el examen 2027, Tepo 🐰 te recomienda sacar al menos ${MARGEN_TEPO} aciertos más de los que pidió la Voca que quieres.`,
  };
  // Preguntas reales de Search Console (90 días al 4-dic-2026) que la página aún no respondía.
  const REALES = {
    enp: [["¿Cuántos aciertos pide cada prepa de la UNAM?", `En el ECOEMS 2026: ${lista(g.escuelas)}. Cada ficha trae los aciertos de 2024 y 2025 y lo que Tepo 🐰 recomienda para 2027.`],
      ["¿Cuántas ENP hay y dónde están?", `Hay ${g.escuelas.length} Escuelas Nacionales Preparatorias (ENP), todas en la Ciudad de México: ${g.escuelas.map((e) => `${e.comun} en ${e.alcaldia}`).join(", ")}.`]],
    voca: [["¿Cuántos aciertos pide cada vocacional del IPN?", `En el ECOEMS 2026: ${lista(g.escuelas)}. Cada ficha trae los aciertos de 2024 y 2025, el área y sus carreras técnicas.`],
      ["¿Cuántas vocacionales hay en la CDMX?", `${enCdmx} de las ${g.escuelas.length} escuelas de nivel medio superior del IPN que participan en el ECOEMS están en la Ciudad de México${enCdmx < g.escuelas.length ? "; las demás, en el Estado de México" : ""}.`]],
  };
  const preg = [
    ...(REALES[g.clave] ?? []),
    ...CUANTAS[g.clave],
    [`¿Cuántos aciertos piden ${g.clave === "voca" ? "las vocacionales del IPN" : g.clave === "cch" ? "los CCH" : "las prepas de la UNAM"}?`,
      `En 2026 pidieron de ${Math.min(...v)} a ${Math.max(...v)} aciertos. La más alta fue ${mayor.doble}, con ${mayor.a2026}, y la más baja ${menor.doble}, con ${menor.a2026}.`],
    [`¿Cuál es ${g.clave === "cch" ? "el CCH" : "la escuela"} más ${g.clave === "voca" ? "pedida del IPN" : "pedida"}?`,
      `Por aciertos, ${mayor.doble}: en 2026 pidió ${mayor.a2026} de ${PREGUNTAS_EXAMEN}. Para 2027, Tepo 🐰 te recomienda alcanzar mínimo ${mayor.meta}.`],
    ["¿Se puede entrar sin examen?",
      `No. Las escuelas ${g.clave === "voca" ? "del IPN" : "de la UNAM"} asignan lugar solo por aciertos en el ECOEMS. Hay que registrarse en la modalidad 2 o 3 de Mi Derecho, Mi Lugar.`],
  ];
  const cuerpo = `
${cabeceraPagina({ migasHtml: m.html, linea: g.clave, h1: h.h1, lead: h.lead, img })}
${RESPUESTA[g.clave] ? `<section class="seccion seccion-respuesta" aria-label="Respuesta rápida">
  <div class="contenedor contenedor-angosto">
    <div class="respuesta-rapida">
      <p><strong>Respuesta rápida:</strong> ${RESPUESTA[g.clave]}</p>
      <p class="respuesta-fuente">Fuente: Gaceta Electrónica de Resultados 2026 de <a href="https://www.miderechomilugar.gob.mx/" target="_blank" rel="noopener">Mi Derecho, Mi Lugar</a> (aciertos mínimos de asignación) · Actualizado: 4 de diciembre de 2026</p>
    </div>
  </div>
</section>` : ""}
<section class="seccion" aria-labelledby="t-planteles">
  <div class="contenedor">
    <div class="encabezado-seccion">
      <h2 id="t-planteles">Aciertos de ${g.titulo.toLowerCase().startsWith("prepas") ? "las prepas" : g.clave === "cch" ? "los CCH" : "las vocacionales"} en el ECOEMS 2026</h2>
      <p>Ordenadas de mayor a menor. Toca una escuela para ver sus tres años de aciertos, su ubicación y escuelas con un puntaje parecido.</p>
    </div>
    <ul class="tarjetas-escuela tarjetas-hub">
      ${[...g.escuelas].sort((a, b) => b.a2026 - a.a2026).map((e) => `
      <li><div class="tarjeta-escuela tarjeta-enlace" data-linea="${e.linea}">
        <span class="te-linea">${e.alcaldia ?? ""}</span>
        <b><a class="te-enlace" href="/escuelas/${e.slug}/">${e.doble}</a></b>
        ${e.honorifico ? `<span class="te-hon">${e.honorifico.replace(/^[^"]*"/, "“").replace(/"$/, "”")}</span>` : ""}
        <span class="te-cifras"><span><i>2024</i>${e.a2024}</span><span><i>2025</i>${e.a2025}</span><span><i>2026</i>${e.a2026}</span><span class="te-meta"><i>Tepo 🐰</i>${e.meta}</span></span>
        ${e.area ? `<span class="te-lugar">${e.area}</span>` : ""}
      </div></li>`).join("")}
    </ul>
    <h3 class="preguntas-escuela-titulo">Cuántos aciertos pide cada ${g.clave === "voca" ? "vocacional del IPN" : g.clave === "cch" ? "CCH de la UNAM" : "prepa de la UNAM"}</h3>
    <ul class="preguntas-escuela">${[...g.escuelas].map((e) => `<li><a href="/escuelas/${e.slug}/">¿Cuántos aciertos pide ${/^(CCH|CET)/.test(e.comun) ? "el" : "la"} ${e.comun}?</a></li>`).join("")}</ul>
  </div>
</section>
<section class="seccion seccion-blanca" aria-labelledby="t-que-es-linea">
  <div class="contenedor contenedor-angosto">
    <div class="prosa">
      <h2 id="t-que-es-linea">Qué son ${g.clave === "cch" ? "los CCH" : g.clave === "enp" ? "las prepas de la UNAM" : "las vocacionales del IPN"}</h2>
      <p>${h.intro}</p>
      <p>Compara con <a href="${g.clave === "voca" ? HUB.enp : HUB.voca}">${g.clave === "voca" ? "las prepas de la UNAM" : "las vocacionales del IPN"}</a> o revisa la <a href="/aciertos/">tabla de aciertos de las ${ESCUELAS.length} escuelas</a>.</p>
    </div>
  </div>
</section>
<section class="seccion seccion-estudiar" aria-labelledby="t-alcanza">
  <div class="contenedor contenedor-angosto">
    <h2 id="t-alcanza">¿Le alcanza para ${g.clave === "cch" ? "un CCH" : g.clave === "enp" ? "una prepa de la UNAM" : "una vocacional"} con lo que sabe hoy?</h2>
    ${caminos(ruta, `hub-${g.clave}`)}
  </div>
</section>
${faqBloque(preg, `Preguntas sobre ${g.titulo}`)}`;
  return {
    META: { ruta, titulo: h.titulo, descripcion }, ACTUALIZADO, nombreCorto: g.titulo, seccion: "escuelas",
    cuerpo: () => cuerpo,
    jsonld: () => [paginaLd({ titulo: h.titulo, ruta, descripcion, tipo: "CollectionPage" }), m.ld, faqLd(preg)],
  };
}

// ---------- /escuelas/ ----------
function paginaEscuelas() {
  const ruta = "/escuelas/";
  const titulo = "Escuelas del ECOEMS 2027: prepas, CCH y vocacionales | ecoems.net";
  const descripcion = `Listado de las ${ESCUELAS.length} escuelas de la UNAM y el IPN que asignan lugar con el examen ECOEMS: prepas, CCH y vocacionales, con sus aciertos y ubicación.`;
  const m = migas([["Inicio", "/"], ["Escuelas", ruta]]);
  const cuerpo = `
${cabeceraPagina({
  img: "escuelas-unam-ipn-ecoems",
  migasHtml: m.html,
  h1: "Escuelas del ECOEMS: prepas, CCH y vocacionales",
  lead: `Las ${ESCUELAS.length} escuelas de la UNAM y del IPN que asignan lugar por aciertos en el examen. Busca por nombre, número o alcaldía.`,
  extra: `<div class="buscador-escuelas"><label for="buscar-escuela">Buscar escuela</label><span class="consulta-campo">${icono("buscar", "ico consulta-ico")}<input id="buscar-escuela" type="search" placeholder="Prepa 6, CCH Sur, Voca 9, CONALEP, Coyoacán…" autocomplete="off"></span></div>`,
})}
<section class="seccion" aria-label="Listado de escuelas">
  <div class="contenedor">
    ${GRUPOS.map((g) => `
    <div class="grupo-escuelas" data-grupo>
      <div class="grupo-cabeza" data-linea="${g.clave}"><h2>${g.titulo}</h2><a href="${HUB[g.clave]}">Ver ${g.titulo}</a></div>
      <ul class="tarjetas-escuela">
        ${g.escuelas.map((e) => `
        <li data-buscar="${[e.comun, e.oficial, e.honorifico ?? "", e.alcaldia ?? ""].join(" ").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()}"><div class="tarjeta-escuela tarjeta-enlace" data-linea="${e.linea}">
          <span class="te-linea">${e.alcaldia ?? ""}</span>
          <b><a class="te-enlace" href="/escuelas/${e.slug}/">${e.doble}</a></b>
          <span class="te-cifras"><span><i>2026</i>${e.a2026}</span><span class="te-meta"><i>Tepo 🐰</i>${e.meta}</span></span>
        </div></li>`).join("")}
      </ul>
    </div>`).join("")}
    <p class="sin-resultados" id="sin-resultados" hidden>No encontramos esa escuela. Revisa el nombre o busca por alcaldía.</p>
    <div class="grupo-escuelas" data-grupo>
      <div class="grupo-cabeza" data-linea="sin"><h2>Escuelas sin examen</h2><a href="/escuelas/sin-examen/">Ver las 521 escuelas sin examen</a></div>
      <ul class="tarjetas-escuela">${SISTEMAS_ORDEN.map((k) => `
        <li data-buscar="${[SISTEMAS[k].nombre, SISTEMAS[k].siglas, SISTEMAS[k].largo ?? "", "sin examen", ...POR_SISTEMA[k].map((p) => `${p.nombre} ${p.municipio}`)].join(" ").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()}"><div class="tarjeta-escuela tarjeta-enlace" data-linea="sin"><span class="te-linea">${POR_SISTEMA[k].length} planteles</span><b><a class="te-enlace" href="${SISTEMAS[k].ruta}">${SISTEMAS[k].nombre}</a></b></div></li>`).join("")}
      </ul>
    </div>
  </div>
</section>`;
  return {
    META: { ruta, titulo, descripcion }, ACTUALIZADO, nombreCorto: "Escuelas del ECOEMS", seccion: "escuelas",
    cuerpo: () => cuerpo,
    jsonld: () => [
      paginaLd({ titulo, ruta, descripcion, tipo: "CollectionPage" }), m.ld,
      { "@context": "https://schema.org", "@type": "ItemList", itemListElement: ESCUELAS.map((e, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITIO.dominio}/escuelas/${e.slug}/`, name: e.doble })) },
    ],
  };
}

export function paginas() {
  return [paginaAciertos(), paginaEscuelas(), ...GRUPOS.map(paginaHub)];
}
