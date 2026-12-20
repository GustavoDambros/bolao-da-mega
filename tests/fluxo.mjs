// Roda com: bash tests/roda.sh fluxo   (sobe o Asaas simulado e o wrangler dev com banco novo)
const W = 'http://127.0.0.1:8787', M = 'http://127.0.0.1:9911', S = { 'x-senha': 'senha-teste-123', 'content-type': 'application/json' };
let falhas = 0;
const ok = (c, n, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + n + (c ? '' : ' -> ' + JSON.stringify(extra))); if (!c) falhas++; };
const j = async (u, o) => { const r = await fetch(u, o); return { s: r.status, d: await r.json().catch(() => ({})) }; };
const post = (u, b, h = { 'content-type': 'application/json' }) => j(u, { method: 'POST', headers: h, body: JSON.stringify(b) });
const adm = (p, b) => (b === undefined ? j(W + p, { headers: S }) : post(W + p, b, S));
const mock = (p, b) => (b === undefined ? j(M + p) : post(M + p, b));
const eu = (t) => j(W + '/api/eu?t=' + t).then((r) => r.d);

const a = (await post(W + '/api/inscricao', { nome: 'Ana Souza', telefone: '11999990001', cotas: 2 })).d.token;
const b = (await post(W + '/api/inscricao', { nome: 'Bruno Lima', telefone: '11999990002', cotas: 3 })).d.token;
const c = (await adm('/api/admin/incluir', { nome: 'Carla Manual', cotas: 1 })).d.token;
ok(a && b && c, 'inscrições criadas');
let e = await eu(a); ok(e.pix === null && e.auto === true, 'antes do plano não há Pix', e);

let est = (await adm('/api/admin/estado')).d;
ok(est.asaas.ativo && !est.asaas.conectado, 'painel: Asaas com chave mas não ligado', est.asaas);
let r = await adm('/api/admin/asaas/conectar', { email: 'ruim' }); ok(r.s === 400, 'conectar recusa e-mail inválido', r);
r = await adm('/api/admin/asaas/conectar', { email: 'teste@example.com' }); ok(r.s === 200, 'conectar cria webhook', r);
r = await adm('/api/admin/asaas/conectar', { email: 'teste@example.com' }); 
let ms = (await mock('/_state')).d;
ok(ms.hooks.length === 1 && ms.hooks[0].authToken.length >= 32 && ms.hooks[0].url === W + '/api/asaas/webhook', 'reconectar atualiza o mesmo webhook', ms.hooks);
ok(ms.hooks[0].events.includes('PAYMENT_RECEIVED') && ms.hooks[0].email === 'teste@example.com', 'webhook com eventos e e-mail');
est = (await adm('/api/admin/estado')).d; ok(est.asaas.conectado, 'painel: Asaas ligado');

r = await adm('/api/admin/plano', { dezenas: 6, jogos: 10 }); ok(r.s === 200, 'plano escolhido (R$ 60 / 6 cotas = R$ 10)', r);
e = await eu(a);
ok(e.valor === 20 && /MOCKQR\d+V20\.00/.test(e.pix || '') && e.chave === null && e.auto, 'Ana recebe QR do Asaas de R$ 20', e);
const qrA1 = e.pix.match(/QR\d+/)[0];
e = await eu(a); ok(e.pix.includes(qrA1), 'segunda consulta reaproveita o mesmo QR');
ms = (await mock('/_state')).d; ok(Object.keys(ms.qrs).length === 1 && ms.qrs[qrA1].allowsMultiplePayments === false && ms.qrs[qrA1].value === 20, 'só um QR criado, pagamento único', ms.qrs);

r = await post(W + '/api/eu/cotas', { t: a, cotas: 3 }); ok(r.s === 400 && /fechadas/.test(r.d.erro), 'cotas fechadas: participante não muda mais sozinho', r);
r = await post(W + '/api/inscricao', { nome: 'Zeca Atrasado', telefone: '11999990009', cotas: 1 }); ok(r.s === 400 && /encerradas/.test(r.d.erro), 'inscrição bloqueada com pagamento aberto', r);
est = (await adm('/api/admin/estado')).d; await adm('/api/admin/cotas', { id: est.participantes.find((x) => x.nome === 'Ana Souza').id, cotas: 3 });
e = await eu(a); const qrA = e.pix.match(/QR\d+/)[0];
ms = (await mock('/_state')).d;
ok(e.valor === 30 && qrA !== qrA1 && ms.qrs[qrA1].deleted && !ms.qrs[qrA].deleted, 'mudou as cotas: QR novo de R$ 30, antigo apagado no Asaas', { e, q: ms.qrs });

r = await mock('/_notify', { event: 'PAYMENT_RECEIVED', payId: 'pay_x', token: 'x'.repeat(40) }); ok(r.d.hook === 401, 'webhook com token errado = 401', r);
r = await j(W + '/api/asaas/webhook', { method: 'POST', body: '{}' }); ok(r.s === 401, 'webhook sem token = 401', r);
r = await mock('/_notify', { event: 'PAYMENT_RECEIVED', payId: 'pay_inexistente' }); ok(r.d.hook === 200, 'webhook de cobrança que não existe = 200 (ignora)', r);
e = await eu(a); ok(!e.pago, 'Ana ainda pendente');

r = await mock('/_pay', { qrId: qrA, notify: true }); ok(r.d.hook === 200, 'webhook de pagamento = 200', r);
const payA = r.d.id;
e = await eu(a); ok(e.pago && e.pagoVia === 'asaas' && e.pix === null, 'Ana marcada como paga automaticamente', e);
r = await mock('/_notify', { event: 'PAYMENT_RECEIVED', payId: payA }); ok(r.d.hook === 200, 'webhook repetido = 200');
let pub = (await j(W + '/api/estado')).d; ok(pub.participantes.find((x) => x.nome.startsWith('Ana')).pago === true, 'lista pública mostra Ana paga');
r = await post(W + '/api/eu/cotas', { t: a, cotas: 5 }); ok(r.s === 400, 'pago não muda cotas (regra original)');
pub = (await j(W + '/api/estado')).d; ok(pub.whatsapp === '5511999990000', 'estado público traz o WhatsApp do organizador');

// Bruno: paga menos, depois completa sem webhook
e = await eu(b); const qrB = e.pix.match(/QR\d+/)[0]; ok(e.valor === 30, 'Bruno deve R$ 30');
r = await mock('/_pay', { qrId: qrB, value: 10, notify: true, semQr: true }); ok(r.d.hook === 200, 'webhook sem pixQrCodeId no corpo = 200');
e = await eu(b); ok(!e.pago, 'pagamento menor não marca pago', e);
est = (await adm('/api/admin/estado')).d; ok(est.participantes.find((x) => x.nome === 'Bruno Lima').asaasRecebido === 10, 'painel mostra R$ 10 recebidos');
await mock('/_pay', { qrId: qrB, value: 20, notify: false });
r = await adm('/api/admin/asaas/conferir', {}); ok(r.s === 200 && r.d.novos === 1, 'conferir agora acha o pagamento sem webhook', r);
e = await eu(b); ok(e.pago && e.pagoVia === 'asaas', 'Bruno pago após conferir', e);
r = await adm('/api/admin/asaas/conferir', {}); ok(r.d.novos === 0, 'conferir de novo não duplica', r);

// estorno
r = await mock('/_refund', { payId: payA }); ok(r.d.hook === 200, 'webhook de estorno = 200');
e = await eu(a); ok(!e.pago && e.pix, 'estorno desmarca o pago e volta o QR', e);

// manual
est = (await adm('/api/admin/estado')).d; const C = est.participantes.find((x) => x.nome === 'Carla Manual');
await adm('/api/admin/pago', { id: C.id, pago: true });
e = await eu(c); ok(e.pago && e.pagoVia === 'manual' && e.pix === null, 'marcar pago à mão continua funcionando', e);
// outra cobrança da conta (sem QR nosso)
ms = (await mock('/_state')).d;
// remover Ana: QR apagado
const A = est.participantes.find((x) => x.nome === 'Ana Souza');
await adm('/api/admin/remover', { id: A.id });
ms = (await mock('/_state')).d; ok(Object.values(ms.qrs).filter((q) => q.externalReference === A.id).every((q) => q.deleted), 'remover participante apaga o QR no Asaas', ms.qrs);
ok((await j(W + '/api/eu?t=' + a)).s === 404, 'link de quem saiu = 404');
await adm('/api/admin/reabrir', {});
r = await post(W + '/api/inscricao', { nome: 'Zeca Atrasado', telefone: '11999990009', cotas: 1 }); ok(r.s === 200 && r.d.token, 'reabrir inscrições volta a aceitar cadastro', r);
r = await post(W + '/api/eu/cotas', { t: r.d.token, cotas: 2 }); ok(r.s === 200, 'e a troca de cotas pelo participante', r);
for (const p of ['/', '/admin', '/cartaz']) ok((await fetch(W + p)).status === 200, 'página ' + p);
console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK'); console.log(JSON.stringify({ b }));
process.exit(falhas ? 1 : 0);
