// Roda com: bash tests/roda.sh liberar-pix   (sobe o Asaas simulado e o wrangler dev com banco novo)
const W = 'http://127.0.0.1:8787', M = 'http://127.0.0.1:9911', S = { 'x-senha': 'senha-teste-123', 'content-type': 'application/json' };
let falhas = 0;
const ok = (c, n, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + n + (c ? '' : ' -> ' + JSON.stringify(extra))); if (!c) falhas++; };
const j = async (u, o) => { const r = await fetch(u, o); return { s: r.status, d: await r.json().catch(() => ({})) }; };
const post = (u, b, h = { 'content-type': 'application/json' }) => j(u, { method: 'POST', headers: h, body: JSON.stringify(b) });
const adm = (p, b) => (b === undefined ? j(W + p, { headers: S }) : post(W + p, b, S));
const eu = (t) => j(W + '/api/eu?t=' + t).then((r) => r.d);
const est = async () => (await adm('/api/admin/estado')).d;
const de = (e, n) => e.participantes.find((x) => x.nome.startsWith(n));
const qrs = async () => Object.keys((await j(M + '/_state')).d.qrs).length;
const tA = (await post(W + '/api/inscricao', { nome: 'Ana Souza', telefone: '11999990001', cotas: 2 })).d.token;
const tB = (await post(W + '/api/inscricao', { nome: 'Bia Lima', telefone: '11999990002', cotas: 2 })).d.token;
const tC = (await post(W + '/api/inscricao', { nome: 'Caio Reis', telefone: '11999990003', cotas: 2 })).d.token;
await adm('/api/admin/asaas/conectar', { email: 't@example.com' });
await adm('/api/admin/site', { valorPrevisto: 50, pagarAte: Date.now() + 3600e3 });
await adm('/api/admin/plano', { dezenas: 6, jogos: 10 });
let a = await eu(tA); ok(!!a.pix && a.pixFechado === false && a.liberado === false, 'no prazo, todo mundo vê o Pix', a);
let e = await est(); ok(e.pagamentoFechado === false, 'painel: pagamento aberto');
await post(M + '/_pay', { qrId: a.pix.match(/QR\d+/)[0], notify: true });
await adm('/api/admin/site', { valorPrevisto: 50, pagarAte: Date.now() - 60e3 });
e = await est(); ok(e.pagamentoFechado === true, 'painel: prazo vencido = pagamento encerrado');
const antes = await qrs();
let b = await eu(tB); ok(b.pix === null && b.pixFechado === true && b.pixErro === null, 'depois do prazo, quem não pagou não vê o Pix', b);
ok(await qrs() === antes, 'e o site nem gera QR no Asaas para essa pessoa');
ok((await eu(tA)).pago === true, 'quem já pagou continua pago');
// liberar uma pessoa
let r = await adm('/api/admin/liberar', { id: de(e, 'Bia').id, liberar: true }); ok(r.s === 200, 'organizador libera o Pix da Bia');
b = await eu(tB); ok(!!b.pix && b.liberado === true && b.pixFechado === false, 'Bia liberada volta a ver o Pix', b);
ok((await eu(tC)).pix === null, 'Caio, não liberado, continua sem Pix');
r = await post(M + '/_pay', { qrId: b.pix.match(/QR\d+/)[0], notify: true }); ok((await eu(tB)).pago === true, 'Bia paga fora do prazo e é confirmada sozinha');
await adm('/api/admin/liberar', { id: de(e, 'Caio').id, liberar: true }); await adm('/api/admin/liberar', { id: de(e, 'Caio').id, liberar: false });
ok((await eu(tC)).pix === null, 'bloquear de novo tira o Pix');
// incluído à mão depois do prazo vê o Pix
r = await adm('/api/admin/incluir', { nome: 'Davi Substituto', telefone: '11999990004', cotas: 1 }); const d = await eu(r.d.token);
ok(!!d.pix && d.liberado === true && d.valor === 10, 'quem o organizador inclui à mão depois do prazo vê o Pix', d);
r = await j(W + '/api/admin/liberar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }); ok(r.s === 401, 'sem senha não libera');
// encerrado também quando os números estão escolhidos, mesmo sem data
await adm('/api/admin/site', { valorPrevisto: 50, pagarAte: null }); ok((await est()).pagamentoFechado === false && !!(await eu(tC)).pix, 'sem data de prazo, o Pix volta para o Caio');
for (let i = 0; i < 10; i++) await adm('/api/admin/jogo', { i, dezenas: [1 + i, 11 + i, 21 + i, 31 + i, 41 + i, 51 + i] });
ok((await est()).pagamentoFechado === true && (await eu(tC)).pix === null, 'com os números escolhidos, o pagamento conta como encerrado');
console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK');
process.exit(falhas ? 1 : 0);
