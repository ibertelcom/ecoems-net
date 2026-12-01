const { chromium } = require('playwright');
const fs = require('fs');
const B = 'http://localhost:8766';
const SIN_ANIO = () => {
  // Evergreen: quita años visibles (también en lo que las herramientas dibujan después) y avisos con fechas; oculta la franja amarilla.
  const map = [[/\baciertos 2026\b/gi, 'aciertos del último año'], [/Aciertos 2024 · 2025 · 2026/g, 'Aciertos de los últimos 3 años'], [/de 2025 a 2026/g, 'del año anterior al último'], [/\b2026\b/g, 'Último año'], [/\b2025\b/g, 'Año anterior'], [/\b2024\b/g, 'Hace 2 años'], [/\s?\b2027\b/g, '']];
  const limpiar = (raiz) => {
    raiz.querySelectorAll?.('.aviso-conv, .franja-instalar').forEach(e => e.remove());
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT); let n;
    const conEmoji = [];
    while ((n = w.nextNode())) { let t = n.nodeValue, o = t; for (const [a, b] of map) t = t.replace(a, b); if (t !== o) n.nodeValue = t; if (t.includes('🐰') && !n.parentNode.classList?.contains('emo')) conEmoji.push(n); }
    for (const n of conEmoji) { const f = document.createDocumentFragment(); n.nodeValue.split('🐰').forEach((p, i, arr) => { f.append(p); if (i < arr.length - 1) { const s = document.createElement('span'); s.className = 'emo'; s.textContent = '🐰'; s.style.fontFamily = '"Noto Color Emoji"'; f.append(s); } }); n.replaceWith(f); }
  };
  const st = document.createElement('style'); st.textContent = ['Archivo', 'Atkinson Hyperlegible'].map(f => `@font-face{font-family:"${f}";src:local("Noto Color Emoji");unicode-range:U+1F300-1FAFF,U+2600-27BF;}`).join(''); document.head.appendChild(st);
  limpiar(document.body);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(x => { if (x.nodeType === 1) limpiar(x); else if (x.nodeType === 3) limpiar(x.parentNode); }))).observe(document.body, { childList: true, subtree: true, characterData: false });
  document.documentElement.style.zoom = '1.3';
};
const espera = ms => new Promise(r => setTimeout(r, ms));
async function scroll(p, total, pasos = 60, ms = 60) { for (let i = 0; i < pasos; i++) { await p.evaluate(d => window.scrollBy(0, d), total / pasos); await espera(ms); } }
async function clip(nombre, ruta, acciones) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, recordVideo: { dir: 'tmp', size: { width: 1920, height: 1080 } } });
  const p = await ctx.newPage();
  await p.goto(B + ruta, { waitUntil: 'networkidle' });
  await p.evaluate(SIN_ANIO); await espera(1500);
  await acciones(p);
  await espera(1200);
  const v = p.video(); await ctx.close(); await b.close();
  fs.renameSync(await v.path(), `webm/${nombre}.webm`);
  console.log('ok', nombre);
}
const irA = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (e) window.scrollTo({ top: e.getBoundingClientRect().top + scrollY - 120, behavior: 'smooth' }); }, sel);
(async () => {
  fs.mkdirSync('webm', { recursive: true });
  const solo = process.argv[2];
  const C = {
    'v1-escuelas': ['/escuelas/', async p => { await scroll(p, 2600, 90); }],
    'v2-modalidades': ['/modalidades/', async p => { await espera(800); await scroll(p, 900, 50); await espera(2500); }],
    'v3-aciertos-tabla': ['/aciertos/', async p => { await irA(p, 'table'); await espera(1500); await scroll(p, 2200, 100, 70); await espera(1500); }],
    'v4-calculadora': ['/calculadora/', async p => {
      const f = p.locator('#calc-aciertos'); await espera(800);
      for (const v of ['90', '100', '80']) { await f.fill(''); await f.type(v, { delay: 250 }); await f.dispatchEvent('input'); await espera(2500); }
      await f.fill(''); await f.type('90', { delay: 250 }); await f.dispatchEvent('input'); await espera(1000);
      await scroll(p, 1400, 70, 70); }],
    'v5-prepas-cerca': ['/prepas-cerca-de-mi/', async p => {
      const a = p.locator('#cm-aciertos'); await a.fill(''); await a.type('92', { delay: 250 }); await espera(800);
      await p.locator('input[name=cm-area][value=ing]').check({ force: true }); await espera(1000);
      await scroll(p, 500, 30); const cp = p.locator('#cm-cp'); await cp.fill(''); await cp.type('07300', { delay: 200 }); await cp.dispatchEvent('input'); await espera(1200);
      await scroll(p, 500, 30); await p.locator('input[name=cm-estilo][value=equilibrado]').check({ force: true }); await espera(1500);
      await scroll(p, 2600, 120, 70); await espera(1500); }],
    'v6-armar-opciones': ['/armar-opciones/', async p => {
      await espera(800);
      for (const v of ['Prepa 6 (ENP 6)', 'CCH Sur', 'Voca 9 (CECyT 9)']) { await p.selectOption('#armar-escuela', { label: v }).catch(() => {}); await espera(700); await p.click('#armar-agregar').catch(() => {}); await espera(1300); }
      const ac = p.locator('#armar-aciertos'); await ac.fill(''); await ac.type('95', { delay: 250 }); await ac.dispatchEvent('input'); await espera(2000);
      const up = p.locator('#armar-lista button').filter({ hasText: /↑|subir/i }); if (await up.count()) { await up.last().click(); await espera(1500); }
      await scroll(p, 700, 40); await espera(1500); }],
    'v7-conalep': ['/escuelas/conalep/', async p => { await irA(p, '#t-significa'); await espera(4000); await scroll(p, 1200, 60); }],
    'v7-bachilleres': ['/escuelas/colegio-de-bachilleres/', async p => { await irA(p, '#t-bacho'); await espera(4000); }],
    'v7-cetis-cbtis': ['/escuelas/cetis-cbtis/', async p => { await irA(p, '#t-diferencia'); await espera(4500); }],
    'v7-iems': ['/escuelas/iems/', async p => { await scroll(p, 1500, 70); }],
    'v7-epo': ['/escuelas/preparatorias-oficiales-edomex/', async p => { await irA(p, '#t-numeros'); await espera(2000); await scroll(p, 800, 50); }],
    'v7-ficha-plantel': ['/escuelas/preparatoria-oficial-110/', async p => { await scroll(p, 1600, 80, 70); }],
    'v10-resultados': ['/resultados/', async p => { await irA(p, '#folio-num'); await espera(3000); }],
  };
  for (const [k, [r, f]] of Object.entries(C)) { if (solo && k !== solo) continue; try { await clip(k, r, f); } catch (e) { console.log('ERR', k, e.message.slice(0, 200)); } }
})();
