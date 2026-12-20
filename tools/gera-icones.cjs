// Gera os ícones do app (PNG) e a imagem de prévia do link (JPEG) e grava em src/icons.js.
// Uso: node tools/gera-icones.cjs [tools/icones.json]
// Precisa do Playwright com o Chromium (npm i -D playwright && npx playwright install chromium) e de internet para as fontes.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const PADRAO = {
  moeda: { topo: '', meio: 'R$', base: 'BOLÃO' },          // textos dentro da moeda. Ex.: { topo: 'R$', meio: '1', base: 'BILHÃO' }
  previa: { rotulo: 'MEGA-SENA', linha1: 'Bolão', linha2: 'da Mega', sub: 'Escolha suas cotas e pague por Pix', dominio: '' }, // dominio: texto da faixa de baixo (vazio = sem faixa)
};
const arq = process.argv[2]; const lido = arq ? JSON.parse(fs.readFileSync(arq, 'utf8')) : {};
const C = { moeda: { ...PADRAO.moeda, ...(lido.moeda || {}) }, previa: { ...PADRAO.previa, ...(lido.previa || {}) } };
const x = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const FONTE = '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Figtree:wght@600;700&display=swap" rel="stylesheet">';
// Moeda dourada sobre verde, em cores chapadas (PNG leve). Cabe na área segura dos ícones mascarados.
const moeda = (cx, cy, r) => { const m = C.moeda, n = Math.max(1, [...String(m.meio)].length), t = r * Math.min(0.86, 1.3 / n); return `
  <circle cx="${cx}" cy="${cy + r * 0.05}" r="${r}" fill="#00542a" opacity=".55"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="#d99a00"/>
  <circle cx="${cx}" cy="${cy}" r="${r * 0.93}" fill="#ffc20e"/>
  <path d="M ${cx - r * 0.80} ${cy - r * 0.30} A ${r * 0.86} ${r * 0.86} 0 0 1 ${cx + r * 0.30} ${cy - r * 0.80} A ${r * 1.05} ${r * 1.05} 0 0 0 ${cx - r * 0.80} ${cy - r * 0.30} Z" fill="#ffe680"/>
  <circle cx="${cx}" cy="${cy}" r="${r * 0.80}" fill="none" stroke="#e0a400" stroke-width="${r * 0.022}" stroke-dasharray="${r * 0.02} ${r * 0.07}"/>
  <text x="${cx}" y="${cy - r * 0.40}" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="${r * 0.26}" fill="#00602f" letter-spacing="${r * 0.01}">${x(m.topo)}</text>
  <text x="${cx}" y="${cy - r * 0.03 + t * 0.35}" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="${t}" fill="#00542a">${x(m.meio)}</text>
  <text x="${cx}" y="${cy + r * 0.60}" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="${r * 0.235}" fill="#00602f" letter-spacing="${r * 0.012}">${x(m.base)}</text>`; };
const raios = (cx, cy, R, n, cor) => { let s = ''; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = a + Math.PI / n * 0.9; s += `<path d="M ${cx} ${cy} L ${cx + R * Math.cos(a)} ${cy + R * Math.sin(a)} L ${cx + R * Math.cos(b)} ${cy + R * Math.sin(b)} Z" fill="${cor}"/>`; } return s; };
const icone = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#00873f"/>${raios(256, 256, 400, 16, '#009648')}${moeda(256, 256, 192)}</svg>`;
const P = C.previa;
const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><defs>
  <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#005c2e"/><stop offset=".55" stop-color="#00873f"/><stop offset="1" stop-color="#00a651"/></linearGradient>
  <linearGradient id="o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset=".6" stop-color="#ffc20e"/><stop offset="1" stop-color="#f0a500"/></linearGradient>
  <pattern id="p" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.8" fill="#ffe066" opacity=".16"/></pattern></defs>
  <rect width="1200" height="630" fill="url(#g)"/><rect width="1200" height="630" fill="url(#p)"/>
  <g opacity=".5">${raios(935, 315, 520, 18, '#00a04e')}</g>
  ${moeda(935, 315, 222)}
  <text x="80" y="150" font-family="Figtree" font-weight="700" font-size="34" fill="#ffe066" letter-spacing="3">${x(P.rotulo)}</text>
  <text x="76" y="262" font-family="Bricolage Grotesque" font-weight="800" font-size="104" fill="#ffffff">${x(P.linha1)}</text>
  <text x="76" y="384" font-family="Bricolage Grotesque" font-weight="800" font-size="118" fill="url(#o)">${x(P.linha2)}</text>
  <text x="80" y="462" font-family="Figtree" font-weight="600" font-size="33" fill="#eafff3">${x(P.sub)}</text>
  ${P.dominio ? `<rect x="80" y="506" width="${Math.round(56 + [...P.dominio].length * 17.3)}" height="62" rx="31" fill="#00401f" opacity=".55"/>
  <text x="108" y="548" font-family="Figtree" font-weight="700" font-size="30" fill="#ffffff">${x(P.dominio)}</text>` : ''}</svg>`;
(async () => {
  const saida = path.join(__dirname, '..', 'src', 'icons.js'); const b = await chromium.launch(); const out = {};
  const render = async (svg, w, h, tipo) => { const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await p.setContent('<html><head>' + FONTE + '</head><body style="margin:0">' + svg.replace('<svg ', '<svg width="' + w + '" height="' + h + '" ') + '</body></html>', { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready); const ok = await p.evaluate(() => document.fonts.check('800 40px "Bricolage Grotesque"'));
    const buf = await p.screenshot(tipo === 'jpeg' ? { type: 'jpeg', quality: 84 } : { type: 'png' }); await p.close(); return { buf, ok }; };
  for (const n of [512, 192, 180]) { const r = await render(icone, n, n, 'png'); out['p' + n] = r.buf.toString('base64'); if (!r.ok) console.log('AVISO: a fonte não carregou no ícone', n); }
  const r = await render(og, 1200, 630, 'jpeg'); out.og = r.buf.toString('base64'); if (!r.ok) console.log('AVISO: a fonte não carregou na imagem de prévia');
  await b.close();
  fs.writeFileSync(saida, '// Ícones do app (PNG) e imagem de prévia do link (JPEG), em base64. Gerado por tools/gera-icones.cjs.\nexport const ICONES = ' + JSON.stringify(out) + ';\n');
  if (process.argv[3]) { fs.writeFileSync(path.join(process.argv[3], 'icone-512.png'), Buffer.from(out.p512, 'base64')); fs.writeFileSync(path.join(process.argv[3], 'previa.jpg'), Buffer.from(out.og, 'base64')); }
  console.log('src/icons.js gravado:', Object.entries(out).map(([k, v]) => k + ' ' + Math.round(v.length / 1024) + ' KB').join(', '));
})();
