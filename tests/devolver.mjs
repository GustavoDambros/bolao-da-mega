// Roda com: bash tests/roda.sh devolver   (sobe o Asaas simulado e o wrangler dev com banco novo)
// Botão "Devolver" do painel: devolve pelo Asaas o que a pessoa pagou a mais (aqui, R$ 1 por cota depois que a cota caiu de R$ 50 para R$ 49).
// Nunca devolve duas vezes, nunca devolve mais que a diferença e não tira o pago nem o número de ninguém.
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
const cfg = (b) => post(M + '/_cfg', b);
const pedidos = async (payId) => (await mock()).estornos.filter((x) => x.payId === payId);

const tk = {};
for (const [nome, cotas] of [['Ana Souza', 2], ['Bia Lima', 1], ['Caio Reis', 3], ['Davi Luz', 1], ['Eva Dias', 2], ['Fabio Melo', 2], ['Gil Rocha', 1], ['Hugo Pena', 1]])
  tk[nome.split(' ')[0]] = (await post(W + '/api/inscricao', { nome, telefone: '119999900' + (10 + Object.keys(tk).length), cotas })).d.token;
await adm('/api/admin/asaas/conectar', { email: 't@example.com' });
await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 50 }); await adm('/api/admin/plano', { dezenas: 7, jogos: 10 });
const pay = {};
for (const n of ['Ana', 'Bia', 'Caio', 'Davi', 'Eva', 'Fabio']) { const q = (await eu(tk[n])).pix.match(/QR\d+/)[0]; pay[n] = (await post(M + '/_pay', { qrId: q, notify: true })).d.id; }
let e = await est();
await adm('/api/admin/pago', { id: de(e, 'Gil').id, pago: true });
let r = await adm('/api/admin/devolver', { id: de(e, 'Ana').id, centavos: 200 }); ok(r.s === 400 && /nada a mais/.test(r.d.erro), 'com a cota a R$ 50 ninguém pagou a mais: nada a devolver', r);
await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 49 }); await adm('/api/admin/plano', { dezenas: 7, jogos: 10 });
e = await est();
const id = Object.fromEntries(e.participantes.map((x) => [x.nome.split(' ')[0], x.id]));
const antes = Object.fromEntries(e.participantes.map((x) => [x.nome.split(' ')[0], x.numeros.join(',')]));
ok(de(e, 'Ana').asaasRecebido === 100 && de(e, 'Ana').valor === 98 && de(e, 'Ana').pago, 'cota a R$ 49: Ana pagou R$ 100 e deve R$ 98');
const confere = async (nome, rot, recebido, estornado) => {
  e = await est(); const x = de(e, nome);
  ok(x.pago && x.pago_via === 'asaas' && x.numeros.join(',') === antes[nome] && x.asaasRecebido === recebido && x.asaasEstornado === estornado, rot + ': pago, mesmos números, recebido ' + recebido + ', devolvido ' + estornado, [x.pago, x.numeros, x.asaasRecebido, x.asaasEstornado]);
};

r = await j(W + '/api/admin/devolver', { method: 'POST', headers: { 'content-type': 'application/json', 'x-senha': 'errada-123' }, body: JSON.stringify({ id: id.Ana, centavos: 200 }) }); ok(r.s === 401, 'sem a senha do painel não devolve');
r = await adm('/api/admin/devolver', { id: id.Ana, centavos: 100 }); ok(r.s === 400 && /mudou/.test(r.d.erro) && (await pedidos(pay.Ana)).length === 0, 'valor diferente do que o painel mostra é recusado, sem chamar o Asaas', r);
// 1) caminho normal
r = await adm('/api/admin/devolver', { id: id.Ana, centavos: 200 });
let ps = await pedidos(pay.Ana); ok(r.s === 200 && r.d.centavos === 200 && ps.length === 1 && ps[0].value === 2 && ps[0].feito, 'devolve R$ 2 (R$ 1 por cota) pelo Asaas', [r, ps]);
ok((await mock()).pays[pay.Ana].refunds[0].description === 'Ajuste do valor da cota', 'a devolução vai com a descrição');
await confere('Ana', 'depois de devolver', 98, 2);
r = await adm('/api/admin/devolver', { id: id.Ana, centavos: 200 }); ok(r.s === 400 && (await pedidos(pay.Ana)).length === 1, 'clicar de novo não devolve outra vez', r);
await post(M + '/_notify', { event: 'PAYMENT_PARTIALLY_REFUNDED', payId: pay.Ana }); await confere('Ana', 'depois do aviso do Asaas', 98, 2);
// 2) dois cliques ao mesmo tempo
const dois = await Promise.all([adm('/api/admin/devolver', { id: id.Bia, centavos: 100 }), adm('/api/admin/devolver', { id: id.Bia, centavos: 100 })]);
ps = await pedidos(pay.Bia); ok(dois.filter((x) => x.s === 200).length === 1 && ps.length === 1, 'dois cliques ao mesmo tempo: uma devolução só', [dois, ps]);
await confere('Bia', 'clique duplo', 49, 1);
// 3) o Asaas recusa (saldo insuficiente): nada muda e dá para tentar de novo
await cfg({ estornoErro: 400 });
r = await adm('/api/admin/devolver', { id: id.Caio, centavos: 300 }); ok(r.s === 502 && /recusou/.test(r.d.erro) && /Saldo insuficiente/.test(r.d.erro), 'recusa do Asaas aparece para o organizador', r);
await confere('Caio', 'depois da recusa', 150, 0);
r = await adm('/api/admin/devolver', { id: id.Caio, centavos: 300 }); ps = await pedidos(pay.Caio); ok(r.s === 200 && ps.filter((x) => x.feito).length === 1, 'tentando de novo, devolve', [r, ps]);
await confere('Caio', 'depois de tentar de novo', 147, 3);
// 4) o Asaas estorna mas a resposta se perde (erro 500): fica reservado, não devolve duas vezes
await cfg({ estornoFalhaDepois: true });
r = await adm('/api/admin/devolver', { id: id.Davi, centavos: 100 }); ok(r.s === 502 && /Confira no Asaas/.test(r.d.erro), 'resposta perdida: avisa para conferir no Asaas', r);
await confere('Davi', 'resposta perdida', 49, 1);
r = await adm('/api/admin/devolver', { id: id.Davi, centavos: 100 }); ok(r.s === 400 && (await pedidos(pay.Davi)).length === 1, 'e não pede a devolução de novo', r);
await post(M + '/_notify', { event: 'PAYMENT_PARTIALLY_REFUNDED', payId: pay.Davi }); await confere('Davi', 'aviso confirma a devolução', 49, 1);
// 5) pior caso: o Asaas não mostra a lista de estornos em lugar nenhum
await cfg({ ocultaEstornos: true });
r = await adm('/api/admin/devolver', { id: id.Eva, centavos: 200 }); ok(r.s === 200 && r.d.situacao === null, 'devolve mesmo sem a lista na resposta', r);
await confere('Eva', 'sem lista de estornos', 98, 2);
await post(M + '/_notify', { event: 'PAYMENT_PARTIALLY_REFUNDED', payId: pay.Eva }); await confere('Eva', 'aviso sem lista não apaga a devolução', 98, 2);
(await mock()); await post(M + '/_estorno/status', { payId: pay.Eva, i: 0, status: 'DONE', payStatus: 'REFUND_IN_PROGRESS', event: 'PAYMENT_REFUND_IN_PROGRESS' }); await confere('Eva', 'cobrança em estorno, sem lista', 98, 2);
r = await adm('/api/admin/asaas/conferir', {}); await confere('Eva', 'conferir pagamentos sem lista', 98, 2);
r = await adm('/api/admin/devolver', { id: id.Eva, centavos: 200 }); ok(r.s === 400 && (await pedidos(pay.Eva)).length === 1, 'sem lista, também não devolve duas vezes', r);
await cfg({ ocultaEstornos: false });
await post(M + '/_estorno/status', { payId: pay.Eva, i: 0, status: 'DONE', payStatus: 'RECEIVED', event: 'PAYMENT_PARTIALLY_REFUNDED' }); await confere('Eva', 'lista aparece e confirma', 98, 2);
// 6) devolução que espera autorização no aplicativo e depois é cancelada: o botão volta
await cfg({ estornoStatus: 'AWAITING_CRITICAL_ACTION_AUTHORIZATION' });
r = await adm('/api/admin/devolver', { id: id.Fabio, centavos: 200 }); ok(r.s === 200 && r.d.situacao === 'AWAITING_CRITICAL_ACTION_AUTHORIZATION', 'devolução aguardando autorização no aplicativo', r);
await confere('Fabio', 'aguardando autorização', 98, 2);
await post(M + '/_estorno/status', { payId: pay.Fabio, i: 0, status: 'CANCELLED' }); await confere('Fabio', 'devolução cancelada no Asaas', 100, 0);
await cfg({ estornoStatus: 'DONE' });
r = await adm('/api/admin/devolver', { id: id.Fabio, centavos: 200 }); ok(r.s === 200 && (await pedidos(pay.Fabio)).length === 2, 'depois do cancelamento dá para devolver de novo', r);
await confere('Fabio', 'devolvido na segunda vez', 98, 2);
// 7) quem não pode receber devolução pelo painel
r = await adm('/api/admin/devolver', { id: id.Gil, centavos: 100 }); ok(r.s === 400 && /pagou pelo Asaas/.test(r.d.erro), 'marcado à mão: não devolve pelo painel', r);
r = await adm('/api/admin/devolver', { id: id.Hugo, centavos: 100 }); ok(r.s === 400, 'quem não pagou: não devolve', r);
r = await adm('/api/admin/devolver', { id: 'nao-existe', centavos: 100 }); ok(r.s === 400, 'pessoa inexistente: não devolve', r);
e = await est(); const total = (await mock()).estornos.filter((x) => x.feito).reduce((t, x) => t + x.value, 0);
ok(total === 2 + 1 + 3 + 1 + 2 + 2 + 2, 'total pedido ao Asaas: uma devolução por pessoa (mais a que foi cancelada)', total);
const todos = e.participantes.flatMap((x) => x.numeros); ok(new Set(todos).size === todos.length && e.participantes.filter((x) => x.pago).length === 7, 'todos seguem pagos e sem número repetido', todos);
console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK');
process.exit(falhas ? 1 : 0);
