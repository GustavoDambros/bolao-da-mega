// Roda com: bash tests/roda.sh cota-fixa   (sobe o Asaas simulado e o wrangler dev com banco novo)
const W = 'http://127.0.0.1:8787', S = { 'x-senha': 'senha-teste-123', 'content-type': 'application/json' };
let falhas = 0;
const ok = (c, n, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + n + (c ? '' : ' -> ' + JSON.stringify(extra))); if (!c) falhas++; };
const j = async (u, o) => { const r = await fetch(u, o); return { s: r.status, d: await r.json().catch(() => ({})) }; };
const post = (u, b, h = { 'content-type': 'application/json' }) => j(u, { method: 'POST', headers: h, body: JSON.stringify(b) });
const adm = (p, b) => (b === undefined ? j(W + p, { headers: S }) : post(W + p, b, S));
const eu = (t) => j(W + '/api/eu?t=' + t).then((r) => r.d);
const pub = async () => (await j(W + '/api/estado')).d;
const tA = (await post(W + '/api/inscricao', { nome: 'Ana Souza', telefone: '11999990001', cotas: 2 })).d.token;
const tB = (await post(W + '/api/inscricao', { nome: 'Bia Lima', telefone: '11999990002', cotas: 5 })).d.token;
// sem valor fixo: cota = custo / cotas
await adm('/api/admin/plano', { dezenas: 7, jogos: 2 }); let p = await pub(); ok(p.valorCota === 12 && (await eu(tA)).valor === 24, 'sem valor fixo: R$ 84 / 7 cotas = R$ 12 por cota', p.valorCota);
await adm('/api/admin/reabrir', {});
let r = await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 3 }); ok(r.s === 400, 'valor fixo abaixo de R$ 7 é recusado');
r = await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 50, metaDezenas: 9 }); ok(r.s === 200 && (await pub()).site.cotaFixa === 50, 'salva o valor fixo de R$ 50');
r = await adm('/api/admin/site', { valorPrevisto: 50, metaDezenas: 9 }); ok((await pub()).site.cotaFixa === 50, 'salvar outros campos sem mandar o valor fixo não apaga ele');
r = await adm('/api/admin/plano', { dezenas: 7, jogos: 10 }); ok(r.s === 400 && /não cobre/.test(r.d.erro), 'jogo que custa mais que a arrecadação (R$ 420 > 7 × R$ 50) é recusado', r);
r = await adm('/api/admin/plano', { dezenas: 7, jogos: 8 }); p = await pub(); ok(r.s === 200 && p.valorCota === 50 && p.plano.custo === 336, 'com valor fixo: cota de R$ 50 mesmo com jogos de R$ 336 (sobra R$ 14)', p);
ok((await eu(tA)).valor === 100 && (await eu(tB)).valor === 250, 'cada pessoa paga R$ 50 por cota');
await adm('/api/admin/plano', { dezenas: 6, jogos: 10 }); ok((await pub()).valorCota === 50, 'trocar os jogos mantém os R$ 50');
await adm('/api/admin/reabrir', {}); await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: null });
await adm('/api/admin/plano', { dezenas: 7, jogos: 2 }); ok((await pub()).valorCota === 12, 'tirando o valor fixo, volta a dividir o custo');
console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK');
process.exit(falhas ? 1 : 0);
