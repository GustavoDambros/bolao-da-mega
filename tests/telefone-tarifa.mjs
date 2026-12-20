// Roda com: bash tests/roda.sh telefone-tarifa   (sobe o Asaas simulado e o wrangler dev com banco novo)
const W = 'http://127.0.0.1:8787', M = 'http://127.0.0.1:9911', S = { 'x-senha': 'senha-teste-123', 'content-type': 'application/json' };
let falhas = 0;
const ok = (c, n, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + n + (c ? '' : ' -> ' + JSON.stringify(extra))); if (!c) falhas++; };
const j = async (u, o) => { const r = await fetch(u, o); return { s: r.status, d: await r.json().catch(() => ({})) }; };
const post = (u, b, h = { 'content-type': 'application/json' }) => j(u, { method: 'POST', headers: h, body: JSON.stringify(b) });
const adm = (p, b) => (b === undefined ? j(W + p, { headers: S }) : post(W + p, b, S));
const eu = (t) => j(W + '/api/eu?t=' + t).then((r) => r.d);
const est = async () => (await adm('/api/admin/estado')).d;
const de = (e, n) => e.participantes.find((x) => x.nome.startsWith(n));
const tA = (await post(W + '/api/inscricao', { nome: 'Ana Souza', telefone: '11999990001', cotas: 2 })).d.token;
const tB = (await post(W + '/api/inscricao', { nome: 'Bia Lima', telefone: '11988870002', cotas: 2 })).d.token;
let e = await est();
// telefone
let r = await post(W + '/api/entrar', { telefone: '11988840002' }); ok(r.s === 404, 'Bia digitou o número errado na inscrição: não entra com o certo');
r = await adm('/api/admin/telefone', { id: de(e, 'Bia').id, telefone: '123' }); ok(r.s === 400, 'painel recusa telefone inválido', r);
r = await adm('/api/admin/telefone', { id: de(e, 'Bia').id, telefone: '(11) 99999-0001' }); ok(r.s === 400 && /Ana Souza/.test(r.d.erro), 'painel recusa número que já é de outra pessoa', r);
r = await adm('/api/admin/telefone', { id: de(e, 'Bia').id, telefone: '(11) 98884-0002' }); ok(r.s === 200, 'painel corrige o telefone', r);
r = await post(W + '/api/entrar', { telefone: '11988840002' }); ok(r.s === 200 && r.d.token === tB, 'agora Bia entra com o número certo', r);
r = await adm('/api/admin/telefone', { id: de(e, 'Bia').id, telefone: '(11) 98884-0002' }); ok(r.s === 200, 'salvar o mesmo número de novo não dá erro');
r = await adm('/api/admin/telefone', { id: de(e, 'Bia').id, telefone: '' }); e = await est(); ok(r.s === 200 && de(e, 'Bia').telefone === null, 'painel tira o telefone', de(e, 'Bia').telefone);
r = await j(W + '/api/admin/telefone', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }); ok(r.s === 401, 'sem senha não muda telefone');
// tarifa do Asaas
await adm('/api/admin/asaas/conectar', { email: 't@example.com' }); await adm('/api/admin/plano', { dezenas: 6, jogos: 10 });
const qr = (await eu(tA)).pix.match(/QR\d+/)[0]; await post(M + '/_pay', { qrId: qr, notify: true });
e = await est(); const a = de(e, 'Ana');
ok(a.pago && a.asaasRecebido === 30 && Math.abs(a.asaasTarifa - 1.99) < 0.001, 'painel mostra a tarifa descontada pelo Asaas (R$ 30,00 recebidos, R$ 1,99 de tarifa)', { r: a.asaasRecebido, t: a.asaasTarifa });
ok(de(e, 'Bia').asaasTarifa === 0, 'quem não pagou pelo Asaas não tem tarifa');
console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK');
process.exit(falhas ? 1 : 0);
