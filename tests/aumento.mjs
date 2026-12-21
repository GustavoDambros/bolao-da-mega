// Roda com: bash tests/roda.sh aumento   (sobe o Asaas simulado e o wrangler dev com banco novo)
// O valor da cota sobe depois que parte do grupo já pagou: quem pagou o valor antigo continua pago e com o número da cota,
// quem ainda não pagou passa a dever o valor novo, e só um estorno tira o pago de alguém.
const W = 'http://127.0.0.1:8787', M = 'http://127.0.0.1:9911', S = { 'x-senha': 'senha-teste-123', 'content-type': 'application/json' };
let falhas = 0;
const ok = (c, n, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + n + (c ? '' : ' -> ' + JSON.stringify(extra))); if (!c) falhas++; };
const j = async (u, o) => { const r = await fetch(u, o); return { s: r.status, d: await r.json().catch(() => ({})) }; };
const post = (u, b, h = { 'content-type': 'application/json' }) => j(u, { method: 'POST', headers: h, body: JSON.stringify(b) });
const adm = (p, b) => (b === undefined ? j(W + p, { headers: S }) : post(W + p, b, S));
const eu = (t) => j(W + '/api/eu?t=' + t).then((r) => r.d);
const est = async () => (await adm('/api/admin/estado')).d;
const de = (e, n) => e.participantes.find((x) => x.nome.startsWith(n));
const qrDe = async (t) => (await eu(t)).pix.match(/QR\d+/)[0];

const tk = {};
for (const [nome, cotas] of [['Ana Souza', 2], ['Bia Lima', 1], ['Caio Reis', 1], ['Davi Luz', 1], ['Eva Dias', 1], ['Fabio Melo', 2]])
  tk[nome.split(' ')[0]] = (await post(W + '/api/inscricao', { nome, telefone: '119999900' + (10 + Object.keys(tk).length), cotas })).d.token;
await adm('/api/admin/asaas/conectar', { email: 't@example.com' });
await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 49 }); await adm('/api/admin/plano', { dezenas: 7, jogos: 9 });
const pay = {};
for (const n of ['Ana', 'Bia', 'Caio']) pay[n] = (await post(M + '/_pay', { qrId: await qrDe(tk[n]), notify: true })).d.id;
const qrVelhoDavi = await qrDe(tk.Davi);
let e = await est();
await adm('/api/admin/pago', { id: de(e, 'Eva').id, pago: true });
e = await est();
const antes = Object.fromEntries(e.participantes.map((x) => [x.nome.split(' ')[0], x.numeros.join(',')]));
ok(e.participantes.filter((x) => x.pago).length === 4 && e.valorCota === 49, 'quatro pagaram com a cota a R$ 49');

// a cota sobe para R$ 53 e o plano ganha mais um jogo
let r = await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 53 }); r = await adm('/api/admin/plano', { dezenas: 7, jogos: 10 });
e = await est();
ok(r.s === 200 && e.valorCota === 53 && e.plano.jogos === 10, 'cota sobe para R$ 53 com 10 jogos', [r, e.valorCota]);
const firme = async (rot) => { e = await est(); ok(['Ana', 'Bia', 'Caio', 'Eva'].every((n) => de(e, n).pago && de(e, n).numeros.join(',') === antes[n]), rot + ': quem pagou R$ 49 continua pago, com os mesmos números', e.participantes.map((x) => [x.nome, x.pago, x.numeros])); };
await firme('depois do aumento');
ok(de(e, 'Ana').valor === 106 && de(e, 'Ana').asaasRecebido === 98, 'painel mostra o valor novo (R$ 106) e o que o Asaas recebeu (R$ 98)', de(e, 'Ana'));
// cada um aparece com o que realmente pagou; quem falta aparece com o valor novo
ok(de(e, 'Ana').pagoValor === 98 && de(e, 'Eva').pagoValor === 49 && de(e, 'Davi').pagoValor === 0 && de(e, 'Davi').valor === 53, 'painel: quem pagou R$ 49 por cota segue em R$ 49 (Asaas e à mão); pendente deve R$ 53', e.participantes.map((x) => [x.nome, x.pagoValor, x.valor]));
ok((await eu(tk.Ana)).valor === 98 && (await eu(tk.Eva)).valor === 49 && (await eu(tk.Davi)).valor === 53, 'no link: quem pagou vê o que pagou, pendente vê o valor novo');
// avisos repetidos do Asaas e a conferência não tiram o pago de ninguém
r = await post(M + '/_notify', { event: 'PAYMENT_RECEIVED', payId: pay.Ana }); ok(r.d.hook === 200, 'aviso repetido do Asaas aceito', r.d);
await post(M + '/_notify', { event: 'PAYMENT_CONFIRMED', payId: pay.Bia }); await post(M + '/_notify', { event: 'PAYMENT_UPDATED', payId: pay.Caio });
await firme('depois de avisos repetidos');
await adm('/api/admin/asaas/conferir', {}); await firme('depois de conferir pagamentos');
for (const n of ['Ana', 'Bia', 'Caio']) ok((await eu(tk[n])).pago, n + ' abre o link e continua paga');
await firme('depois de abrirem o link');
// quem ainda não pagou deve o valor novo
let d = await eu(tk.Davi);
ok(d.valor === 53 && /V53\.00/.test(d.pix) && (await j(M + '/_state')).d.qrs[qrVelhoDavi].deleted, 'pendente vê o Pix de R$ 53 e o QR antigo de R$ 49 é apagado', d.pix);
await post(M + '/_pay', { qrId: qrVelhoDavi, notify: true });
e = await est(); ok(!de(e, 'Davi').pago && de(e, 'Davi').asaasRecebido === 49, 'pagar o QR antigo de R$ 49 depois do aumento não marca como pago (fica registrado no painel)', de(e, 'Davi'));
await post(M + '/_pay', { qrId: await qrDe(tk.Fabio), notify: true });
e = await est(); ok(de(e, 'Fabio').pago && de(e, 'Fabio').asaasRecebido === 106, 'quem paga R$ 53 por cota é marcado como pago', de(e, 'Fabio'));
// só estorno tira o pago
await post(M + '/_estorno', { payId: pay.Bia, value: 1 });
e = await est(); ok(!de(e, 'Bia').pago && de(e, 'Bia').numeros.length === 0, 'estorno de quem pagou o valor antigo tira o pago', de(e, 'Bia'));
await post(M + '/_refund', { payId: pay.Caio });
e = await est(); ok(!de(e, 'Caio').pago && de(e, 'Ana').pago && de(e, 'Eva').pago, 'estorno integral tira o pago; os outros seguem pagos');
// marcar à mão anotando o valor pago por fora
r = await adm('/api/admin/pago', { id: de(e, 'Davi').id, pago: true, centavos: 5400 });
e = await est(); ok(de(e, 'Davi').pago && de(e, 'Davi').pagoValor === 54 && de(e, 'Davi').asaasRecebido === 49, 'marcado à mão com R$ 54 anotados: o painel guarda R$ 54', de(e, 'Davi'));
await adm('/api/admin/pago', { id: de(e, 'Davi').id, pago: false });
e = await est(); ok(!de(e, 'Davi').pago && de(e, 'Davi').pagoValor === 0, 'desmarcado: volta a dever o valor da cota');
// Asaas fora do ar: a página não trava
await post(M + '/_cfg', { travar: true });
await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 54 }); await adm('/api/admin/plano', { dezenas: 7, jogos: 10 });
const t0 = Date.now(); d = await eu(tk.Davi); const seg = (Date.now() - t0) / 1000;
ok(seg < 14 && d.pix === null && /Não consegui gerar o Pix/.test(d.pixErro || ''), 'Asaas sem responder: em 10 s o link mostra o aviso em vez de travar', [seg, d.pixErro]);
await post(M + '/_cfg', { travar: false });
d = await eu(tk.Davi); ok(/V54\.00/.test(d.pix || ''), 'Asaas voltou: o Pix aparece', d.pix);
console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK');
process.exit(falhas ? 1 : 0);
