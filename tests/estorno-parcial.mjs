// Roda com: bash tests/roda.sh estorno-parcial   (sobe o Asaas simulado e o wrangler dev com banco novo)
// Cenário: a cota fixa cai de R$ 50 para R$ 49 depois que parte do grupo já pagou, e o organizador devolve R$ 1 por cota no Asaas.
// O estorno parcial não pode tirar o pago nem o número da cota de quem continua com o recebido cobrindo o devido.
const W = 'http://127.0.0.1:8787', M = 'http://127.0.0.1:9911', S = { 'x-senha': 'senha-teste-123', 'content-type': 'application/json' };
let falhas = 0;
const ok = (c, n, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + n + (c ? '' : ' -> ' + JSON.stringify(extra))); if (!c) falhas++; };
const j = async (u, o) => { const r = await fetch(u, o); return { s: r.status, d: await r.json().catch(() => ({})) }; };
const post = (u, b, h = { 'content-type': 'application/json' }) => j(u, { method: 'POST', headers: h, body: JSON.stringify(b) });
const adm = (p, b) => (b === undefined ? j(W + p, { headers: S }) : post(W + p, b, S));
const eu = (t) => j(W + '/api/eu?t=' + t).then((r) => r.d);
const est = async () => (await adm('/api/admin/estado')).d;
const de = (e, n) => e.participantes.find((x) => x.nome.startsWith(n));
const mock = async () => (await j(M + '/_state')).d;

const tk = {};
for (const [nome, cotas] of [['Ana Souza', 2], ['Bia Lima', 1], ['Caio Reis', 3], ['Davi Luz', 1], ['Eva Dias', 2], ['Fabio Melo', 2], ['Gil Rocha', 1], ['Hugo Pena', 1], ['Iara Sol', 1], ['Joao Mar', 2]])
  tk[nome.split(' ')[0]] = (await post(W + '/api/inscricao', { nome, telefone: '119999900' + (10 + Object.keys(tk).length), cotas })).d.token;
await adm('/api/admin/asaas/conectar', { email: 't@example.com' });
let r = await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 50 }); ok(r.s === 200, 'cota fixa de R$ 50');
r = await adm('/api/admin/plano', { dezenas: 7, jogos: 10 }); ok(r.s === 200, 'escolhe os jogos (10 de 7 dezenas, R$ 420)', r);
const hooks = (await mock()).hooks[0].events;
ok(['PAYMENT_PARTIALLY_REFUNDED', 'PAYMENT_REFUND_IN_PROGRESS', 'PAYMENT_REFUND_DENIED', 'PAYMENT_REFUNDED'].every((x) => hooks.includes(x)), 'o aviso cadastrado no Asaas inclui os eventos de estorno parcial', hooks);

// seis pessoas pagam R$ 50 por cota; Gil paga por fora (marcado à mão); Joao só abre o link (QR de R$ 100) e não paga
const pay = {};
for (const n of ['Ana', 'Bia', 'Caio', 'Davi', 'Eva', 'Fabio', 'Hugo', 'Iara']) { const q = (await eu(tk[n])).pix.match(/QR\d+/)[0]; pay[n] = (await post(M + '/_pay', { qrId: q, notify: true })).d.id; }
let e = await est();
await adm('/api/admin/pago', { id: de(e, 'Gil').id, pago: true });
const qrVelho = (await eu(tk.Joao)).pix.match(/QR\d+/)[0];
e = await est();
const antes = Object.fromEntries(e.participantes.map((x) => [x.nome.split(' ')[0], x.numeros.join(',')]));
ok(e.participantes.filter((x) => x.pago).length === 9 && de(e, 'Ana').asaasRecebido === 100 && antes.Ana.split(',').length === 2, 'nove pagaram a R$ 50 por cota e têm número', e.participantes.map((x) => [x.nome, x.pago, x.numeros]));

// a cota fixa cai para R$ 49 e os jogos são escolhidos de novo
r = await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 49 }); r = await adm('/api/admin/plano', { dezenas: 7, jogos: 10 });
e = await est();
ok(r.s === 200 && e.valorCota === 49 && e.cotas === 16, 'plano regravado com a cota a R$ 49', [e.valorCota, e.cotas]);
ok(e.participantes.filter((x) => x.pago).length === 9 && e.participantes.every((x) => x.numeros.join(',') === antes[x.nome.split(' ')[0]]), 'quem já pagou continua pago, com os mesmos números', e.participantes.map((x) => [x.nome, x.pago, x.numeros]));
const jo = await eu(tk.Joao);
ok(jo.valor === 98 && /V98\.00/.test(jo.pix) && !jo.pix.includes(qrVelho + 'V'), 'pendente passa a ver o Pix de R$ 49 por cota', jo.pix);
ok((await mock()).qrs[qrVelho].deleted === true, 'o QR antigo de R$ 50 por cota é apagado no Asaas');

const confere = async (nome, rot, recebido, estornado) => {
  e = await est(); const x = de(e, nome), u = await eu(tk[nome]);
  ok(x.pago && x.pago_via === 'asaas' && u.pago && x.numeros.join(',') === antes[nome] && u.numeros.join(',') === antes[nome], rot + ': continua pago e com os mesmos números', [x.pago, x.numeros, antes[nome]]);
  ok(x.asaasRecebido === recebido && x.asaasEstornado === estornado, rot + ': painel mostra recebido ' + recebido + ' e devolvido ' + estornado, [x.asaasRecebido, x.asaasEstornado]);
};
// 1) estorno parcial em que a cobrança continua RECEIVED e chega o aviso PAYMENT_PARTIALLY_REFUNDED
r = await post(M + '/_estorno', { payId: pay.Ana, value: 2 }); ok(r.d.hook === 200, 'aviso de estorno parcial aceito', r.d);
await confere('Ana', 'estorno parcial (cobrança segue RECEIVED)', 98, 2);
ok(Math.abs(de(e, 'Ana').asaasTarifa - 1.99) < 0.001, 'a tarifa do pagamento não muda com o estorno', de(e, 'Ana').asaasTarifa);
// 2) pior caso: o Asaas passa a cobrança para REFUNDED e manda PAYMENT_REFUNDED mesmo sendo parcial
r = await post(M + '/_estorno', { payId: pay.Bia, value: 1, payStatus: 'REFUNDED', event: 'PAYMENT_REFUNDED' });
await confere('Bia', 'estorno parcial com cobrança REFUNDED', 49, 1);
// 3) estorno parcial ainda em andamento (cobrança REFUND_IN_PROGRESS, estorno PENDING) e depois concluído
r = await post(M + '/_estorno', { payId: pay.Caio, value: 3, payStatus: 'REFUND_IN_PROGRESS', status: 'PENDING', event: 'PAYMENT_REFUND_IN_PROGRESS' });
await confere('Caio', 'estorno parcial em andamento', 147, 3);
await post(M + '/_estorno/status', { payId: pay.Caio, i: 0, status: 'DONE', payStatus: 'RECEIVED', event: 'PAYMENT_PARTIALLY_REFUNDED' });
await confere('Caio', 'estorno parcial concluído', 147, 3);
// 4) o Asaas devolve a cobrança já com o valor reduzido, além da lista de estornos: não desconta duas vezes
r = await post(M + '/_estorno', { payId: pay.Davi, value: 1, reduzValor: true });
await confere('Davi', 'cobrança com valor já reduzido', 49, 1);
// 5) o aviso não chega: "Conferir pagamentos agora" enxerga o estorno
await post(M + '/_estorno', { payId: pay.Eva, value: 2, notify: false });
await confere('Eva', 'sem aviso, antes de conferir', 100, 0);
r = await adm('/api/admin/asaas/conferir', {}); ok(r.s === 200 && r.d.novos === 1, 'conferir pagamentos acha o estorno que ficou sem aviso', r.d);
await confere('Eva', 'depois de conferir', 98, 2);
r = await adm('/api/admin/asaas/conferir', {}); ok(r.d.novos === 0, 'conferir de novo não acha nada', r.d);
// 6) estorno cancelado não conta como devolvido
await post(M + '/_estorno', { payId: pay.Hugo, value: 30, status: 'PENDING', payStatus: 'REFUND_IN_PROGRESS', event: 'PAYMENT_REFUND_IN_PROGRESS' });
e = await est(); ok(!de(e, 'Hugo').pago && de(e, 'Hugo').numeros.length === 0, 'estorno em andamento que deixa o recebido abaixo do devido tira o pago', de(e, 'Hugo'));
await post(M + '/_estorno/status', { payId: pay.Hugo, i: 0, status: 'CANCELLED', payStatus: 'RECEIVED' });
e = await est(); ok(de(e, 'Hugo').pago && de(e, 'Hugo').asaasRecebido === 50 && de(e, 'Hugo').asaasEstornado === 0, 'estorno cancelado: volta a ficar pago', de(e, 'Hugo'));
// 7) devolver mais do que R$ 1 por cota deixa o recebido abaixo do devido: aí sim tira o pago
await post(M + '/_estorno', { payId: pay.Ana, value: 1 });
e = await est(); ok(!de(e, 'Ana').pago && de(e, 'Ana').numeros.length === 0 && de(e, 'Ana').asaasRecebido === 97, 'segundo estorno deixa R$ 97 para um devido de R$ 98: perde o pago', de(e, 'Ana'));
// 8) estorno integral continua tirando o pago, com ou sem a lista de estornos
await post(M + '/_refund', { payId: pay.Fabio });
e = await est(); ok(!de(e, 'Fabio').pago && de(e, 'Fabio').asaasRecebido === 0, 'estorno integral (sem lista) tira o pago', de(e, 'Fabio'));
await post(M + '/_estorno', { payId: pay.Iara, value: 50, payStatus: 'REFUNDED', event: 'PAYMENT_REFUNDED' });
e = await est(); ok(!de(e, 'Iara').pago && de(e, 'Iara').asaasRecebido === 0, 'estorno integral (com lista) tira o pago', de(e, 'Iara'));
// 9) quem foi marcado à mão nunca é mexido
ok(de(e, 'Gil').pago && de(e, 'Gil').pago_via === 'manual' && de(e, 'Gil').numeros.join(',') === antes.Gil, 'marcado à mão segue pago');
const todos = e.participantes.flatMap((x) => x.numeros); ok(new Set(todos).size === todos.length, 'nenhum número de cota repetido', todos);
console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK');
process.exit(falhas ? 1 : 0);
