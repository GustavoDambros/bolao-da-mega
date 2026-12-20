// Roda com: bash tests/roda.sh recibo-asaas   (sobe o Asaas simulado e o wrangler dev com banco novo)
const W = 'http://127.0.0.1:8787', M = 'http://127.0.0.1:9911', S = { 'x-senha': 'senha-teste-123', 'content-type': 'application/json' };
let falhas = 0;
const ok = (c, n, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + n + (c ? '' : ' -> ' + JSON.stringify(extra))); if (!c) falhas++; };
const j = async (u, o) => { const r = await fetch(u, o); return { s: r.status, d: await r.json().catch(() => ({})) }; };
const post = (u, b, h = { 'content-type': 'application/json' }) => j(u, { method: 'POST', headers: h, body: JSON.stringify(b) });
const adm = (p, b) => (b === undefined ? j(W + p, { headers: S }) : post(W + p, b, S));
const eu = (t) => j(W + '/api/eu?t=' + t).then((r) => r.d);
const tA = (await post(W + '/api/inscricao', { nome: 'Ana Souza', telefone: '11999990001', cotas: 2 })).d.token;
const tB = (await post(W + '/api/inscricao', { nome: 'Bia Lima', telefone: '11999990002', cotas: 2 })).d.token;
const tC = (await post(W + '/api/inscricao', { nome: 'Caio Reis', telefone: '11999990003', cotas: 2 })).d.token;
const tD = (await post(W + '/api/inscricao', { nome: 'Davi Luz', telefone: '11999990004', cotas: 2 })).d.token;
await adm('/api/admin/asaas/conectar', { email: 't@example.com' });
await adm('/api/admin/plano', { dezenas: 6, jogos: 10 });
const qr = async (t) => (await eu(t)).pix.match(/QR\d+/)[0];
ok((await eu(tA)).reciboAsaas === null, 'sem pagamento não há recibo');
let r = await post(M + '/_pay', { qrId: await qr(tA), notify: true });
let a = await eu(tA); ok(a.pago && a.reciboAsaas === 'https://www.asaas.com/comprovantes/' + r.d.id, 'pagou: recibo do Asaas aparece no perfil', a.reciboAsaas);
let e = (await adm('/api/admin/estado')).d; ok(e.participantes.find((x) => x.nome === 'Ana Souza').recibo_asaas === a.reciboAsaas, 'e no painel');
// aviso chegou sem o link: o site busca depois
r = await post(M + '/_pay', { qrId: await qr(tB), notify: true, semRecibo: true });
let b = await eu(tB); ok(b.pago && b.reciboAsaas === null, 'aviso sem link: ainda sem recibo', b.reciboAsaas);
await post(M + '/_recibo', { payId: r.d.id, url: 'https://www.asaas.com/comprovantes/depois' });
b = await eu(tB); ok(b.reciboAsaas === 'https://www.asaas.com/comprovantes/depois', 'na consulta seguinte o site busca o link no Asaas', b.reciboAsaas);
// link de fora do Asaas é ignorado
r = await post(M + '/_pay', { qrId: await qr(tC), notify: true, semRecibo: true });
await post(M + '/_recibo', { payId: r.d.id, url: 'https://exemplo-malicioso.com/asaas.com' });
let c = await eu(tC); c = await eu(tC); c = await eu(tC); c = await eu(tC); ok(c.pago && c.reciboAsaas === null, 'endereço que não é do Asaas é ignorado', c.reciboAsaas);
const antes = (await j(M + '/_state')).d.log.length; await eu(tC); await eu(tC);
ok((await j(M + '/_state')).d.log.length === antes, 'depois de 3 tentativas para de consultar o Asaas');
// pago à mão não tem recibo do Asaas
e = (await adm('/api/admin/estado')).d; await adm('/api/admin/pago', { id: e.participantes.find((x) => x.nome === 'Davi Luz').id, pago: true });
ok((await eu(tD)).reciboAsaas === null, 'pago marcado à mão não mostra recibo do Asaas');
console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK');
process.exit(falhas ? 1 : 0);
