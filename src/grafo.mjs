// Grafo de entidades (SEO semántico, 22-dic-2026, OK de Victor).
// Cada página publica UN solo JSON-LD con @graph. Cada cosa tiene un @id fijo (URL + #fragmento) y las
// demás la referencian por ese @id: el sitio, la organización, las personas que revisan, la página,
// la escuela, su sistema (ENP, CCH, DGETI…) y la institución (UNAM, IPN).
// Paridad 1:1: aquí no se agrega ningún hecho que no esté ya en la página; solo se conectan.
// sameAs: solo artículos de Wikipedia y sitios oficiales verificados el 22-dic-2026.
import { SITIO } from "./plantilla.mjs";
import { REVISORES } from "./componentes.mjs";
import { SISTEMAS } from "./sinexamen.mjs";

const D = SITIO.dominio;
const WIKI = "https://es.wikipedia.org/wiki/";
const ORG = `${D}/#org`, SITE = `${D}/#sitio`;
const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const personaId = (nombre) => `${D}/contacto/#${slug(nombre)}`;

// Instituciones madre.
const INST = {
  unam: { "@type": "CollegeOrUniversity", "@id": `${D}/#unam`, name: "Universidad Nacional Autónoma de México", alternateName: "UNAM",
    sameAs: [`${WIKI}Universidad_Nacional_Aut%C3%B3noma_de_M%C3%A9xico`] },
  ipn: { "@type": "CollegeOrUniversity", "@id": `${D}/#ipn`, name: "Instituto Politécnico Nacional", alternateName: "IPN",
    sameAs: [`${WIKI}Instituto_Polit%C3%A9cnico_Nacional`, "https://www.ipn.mx/"] },
};

// Sistemas con examen (sus hubs no están en SISTEMAS de sinexamen.mjs).
const SIS_EXTRA = {
  "/escuelas/prepas-unam/": { name: "Escuela Nacional Preparatoria", alternateName: ["ENP", "Prepas UNAM"], parent: "unam",
    sameAs: [`${WIKI}Escuela_Nacional_Preparatoria`] },
  "/escuelas/cch-unam/": { name: "Colegio de Ciencias y Humanidades", alternateName: ["CCH", "CCH UNAM"], parent: "unam",
    sameAs: [`${WIKI}Colegio_de_Ciencias_y_Humanidades`] },
  "/escuelas/vocacionales-ipn/": { name: "Vocacionales del IPN (CECyT y CET)", alternateName: ["Vocas IPN", "CECyT"], parent: "ipn", sameAs: [] },
};
const SAMEAS_SIN = {
  conalep: [`${WIKI}Colegio_Nacional_de_Educaci%C3%B3n_Profesional_T%C3%A9cnica`, "https://www.conalep.edu.mx/"],
  iems: [`${WIKI}Instituto_de_Educaci%C3%B3n_Media_Superior_de_la_Ciudad_de_M%C3%A9xico`],
};

function sistemaNodo(ruta) {
  const id = `${D}${ruta}#sistema`;
  const extra = SIS_EXTRA[ruta];
  if (extra) {
    return [{ "@type": "EducationalOrganization", "@id": id, name: extra.name, alternateName: extra.alternateName, url: `${D}${ruta}`,
      parentOrganization: { "@id": INST[extra.parent]["@id"] }, ...(extra.sameAs.length ? { sameAs: extra.sameAs } : {}) }, INST[extra.parent]];
  }
  if (ruta === "/escuelas/sin-examen/") return null;
  const k = Object.keys(SISTEMAS).find((s) => SISTEMAS[s].ruta === ruta);
  if (!k) return null;
  const s = SISTEMAS[k];
  return [{ "@type": "EducationalOrganization", "@id": id, name: s.largo ?? s.nombre, alternateName: [s.siglas, s.corto].filter((x, i, a) => x && a.indexOf(x) === i && x !== (s.largo ?? s.nombre)),
    url: `${D}${ruta}`, ...(SAMEAS_SIN[k] ? { sameAs: SAMEAS_SIN[k] } : {}) }];
}

const ORG_NODO = {
  "@type": "Organization", "@id": ORG, name: "ecoems.net", url: `${D}/`, logo: `${D}/favicon.svg`,
  parentOrganization: { "@type": "Organization", name: "Ibertelcom Digital", url: "https://ibertelcom.com" },
  sameAs: [`${SITIO.lat}/`, SITIO.app],
};
const SITE_NODO = { "@type": "WebSite", "@id": SITE, name: "ecoems.net", url: `${D}/`, inLanguage: "es-MX", publisher: { "@id": ORG } };
const PERSONAS = REVISORES.map((p) => ({ "@type": "Person", "@id": personaId(p.ld), name: p.ld, jobTitle: p.puesto, url: `${D}/contacto/#t-quienes`, worksFor: { "@id": ORG } }));

const ES_PAGINA = new Set(["WebPage", "CollectionPage", "ContactPage", "AboutPage", "FAQPage"]);
const PRINCIPAL = new Set(["HighSchool", "CollegeOrUniversity", "EducationalOrganization", "Dataset", "WebApplication"]);
const FRAG = { BreadcrumbList: "migas", FAQPage: "faq", ItemList: "lista", Dataset: "datos", WebApplication: "app", VideoObject: "video" };

export function grafo(ruta, lista) {
  const url = `${D}${ruta}`;
  const pid = `${url}#pagina`;
  const nodos = [], extra = [];
  let pagina = null, principal = null, migas = null, video = null, itemList = null;
  for (const o0 of lista) {
    const { "@context": _, ...o } = o0;
    const t = o["@type"];
    if (t === "WebSite") { Object.assign(SITE_NODO_LOCAL(extra), { description: o.description }); continue; }
    if (t === "Organization" && o.name === "ecoems.net") {
      const { founder, employee, ...resto } = o;
      extra.push({ ...ORG_NODO, ...resto, "@id": ORG,
        ...(founder ? { founder: { "@id": personaId(founder.name) } } : {}),
        ...(employee ? { employee: employee.map((p) => ({ "@id": personaId(p.name) })) } : {}) });
      for (const p of employee ?? []) extra.push({ ...p, "@id": personaId(p.name), worksFor: { "@id": ORG }, url: `${D}/contacto/#t-quienes` });
      continue;
    }
    if (ES_PAGINA.has(t) && t !== "FAQPage" && !pagina) { pagina = { ...o, "@id": pid }; nodos.push(pagina); continue; }
    if (PRINCIPAL.has(t) && !principal) { principal = { ...o, "@id": `${url}#${FRAG[t] ?? "escuela"}` }; nodos.push(principal); continue; }
    const f = FRAG[t];
    const n = { ...o, ...(f ? { "@id": `${url}#${f}` } : {}) };
    if (t === "BreadcrumbList") migas = n;
    if (t === "VideoObject") video = n;
    if (t === "ItemList") itemList = n;
    if (t === "FAQPage") n.isPartOf = { "@id": pid };
    nodos.push(n);
  }

  // Sistema: el hub de la ficha es el penúltimo eslabón de las migas; un hub es su propio sistema.
  const migasUrls = migas?.itemListElement?.map((x) => x.item) ?? [];
  const hubUrl = principal && principal["@type"] === "HighSchool" ? migasUrls.at(-2) : url;
  const hubRuta = hubUrl?.startsWith(D) ? hubUrl.slice(D.length) : null;
  const sis = hubRuta ? sistemaNodo(hubRuta) : null;
  if (sis) extra.push(...sis);
  if (principal && principal["@type"] === "HighSchool" && sis) principal.parentOrganization = { "@id": sis[0]["@id"] };

  if (pagina) {
    pagina.isPartOf = { "@id": SITE };
    pagina.publisher = { "@id": ORG };
    if (pagina.reviewedBy) { pagina.reviewedBy = pagina.reviewedBy.map((p) => ({ "@id": personaId(p.name) })); extra.push(...PERSONAS); }
    if (migas) pagina.breadcrumb = { "@id": migas["@id"] };
    if (video) pagina.video = { "@id": video["@id"] };
    const foco = principal ?? (sis && !principal ? sis[0] : null);
    if (foco && !pagina.about) pagina.about = { "@id": foco["@id"] };
    if (!foco && pagina["@type"] === "ContactPage") { pagina.about = { "@id": ORG }; pagina.mainEntity = { "@id": ORG }; }
    if (principal) pagina.mainEntity = { "@id": principal["@id"] };
    else if (itemList) pagina.mainEntity = { "@id": itemList["@id"] };
  }
  const base = [ORG_NODO, SITE_NODO];
  const visto = new Set();
  const todos = [...extra.filter((n) => n["@id"] === SITE || n["@id"] === ORG), ...base, ...nodos, ...extra]
    .filter((n) => { const id = n["@id"]; if (!id) return true; if (visto.has(id)) return false; visto.add(id); return true; });
  return { "@context": "https://schema.org", "@graph": todos };

  function SITE_NODO_LOCAL(arr) { const n = { ...SITE_NODO }; arr.push(n); return n; }
}

