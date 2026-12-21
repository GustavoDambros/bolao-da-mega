// Roda com: bash tests/roda.sh acerto   (sobe o Asaas simulado e o wrangler dev com banco novo)
// Valor de acerto: a cota mudou no meio do caminho (R$ 49, depois R$ 53) e o organizador decide que no fim todos acertam em R$ 51.
// Quem ainda não pagou continua vendo R$ 53; o painel mostra quanto cobrar de quem pagou menos e quanto devolver a quem pagou mais.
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
for (const [nome, cotas] of [['Ana Souza', 2], ['Bia Lima', 1], ['Caio Reis', 1], ['Davi Luz', 1], ['Eva Dias', 1], ['Fabio Melo', 1]])
  tk[nome.split(' ')[0]] = (await post(W + '/api/inscricao', { nome, telefone: '119999900' + (10 + Object.keys(tk).length), cotas })).d.token;
await adm('/api/admin/asaas/conectar', { email: 't@example.com' });
await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 49 }); await adm('/api/admin/plano', { dezenas: 7, jogos: 8 });
const pay = {};
for (const n of ['Ana', 'Bia']) pay[n] = (await post(M + '/_pay', { qrId: await qrDe(tk[n]), notify: true })).d.id;
let e = await est();
await adm('/api/admin/pago', { id: de(e, 'Eva').id, pago: true, centavos: 4900 });
await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 53 }); await adm('/api/admin/plano', { dezenas: 7, jogos: 8 });
for (const n of ['Caio', 'Fabio']) pay[n] = (await post(M + '/_pay', { qrId: await qrDe(tk[n]), notify: true })).d.id;
e = await est();
const antes = Object.fromEntries(e.participantes.map((x) => [x.nome.split(' ')[0], x.numeros.join(',')]));
ok(e.participantes.filter((x) => x.pago).length === 5 && de(e, 'Ana').acerto === 106 && de(e, 'Caio').acerto === 53, 'sem valor de acerto, a referência é a cota de hoje (R$ 53)', e.participantes.map((x) => [x.nome, x.pago, x.acerto]));

// define o acerto em R$ 51
let r = await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 53, cotaAcerto: 3 }); ok(r.s === 400, 'valor de acerto abaixo de R$ 7 é recusado', r);
r = await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 53, cotaAcerto: 51 }); e = await est();
ok(r.s === 200 && e.site.cotaAcerto === 51 && e.valorCota === 53, 'valor de acerto de R$ 51 salvo; a cota de quem vai pagar segue R$ 53', [r, e.site.cotaAcerto, e.valorCota]);
ok(de(e, 'Ana').acerto === 102 && de(e, 'Ana').pagoValor === 98 && de(e, 'Eva').acerto === 51 && de(e, 'Eva').pagoValor === 49, 'quem pagou R$ 49 por cota: falta R$ 2 por cota (Asaas e à mão)', [de(e, 'Ana'), de(e, 'Eva')]);
ok(de(e, 'Caio').acerto === 51 && de(e, 'Caio').pagoValor === 53, 'quem pagou R$ 53: R$ 2 a devolver');
ok(e.participantes.filter((x) => x.pago).length === 5 && e.participantes.every((x) => x.numeros.join(',') === antes[x.nome.split(' ')[0]]), 'definir o acerto não tira o pago nem o número de ninguém');
let d = await eu(tk.Davi); ok(d.valor === 53 && /V53\.00/.test(d.pix), 'quem ainda não pagou continua vendo o Pix de R$ 53', d.pix);
r = await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 53 }); e = await est(); ok(e.site.cotaAcerto === 51, 'salvar o formulário sem o campo mantém o valor de acerto');

// devolver pelo painel vai até o valor de acerto e não desmarca
r = await adm('/api/admin/devolver', { id: de(e, 'Ana').id, centavos: 200 }); ok(r.s === 400, 'quem pagou menos que o acerto não tem o que receber de volta', r);
r = await adm('/api/admin/devolver', { id: de(e, 'Caio').id, centavos: 200 });
e = await est(); ok(r.s === 200 && de(e, 'Caio').pago && de(e, 'Caio').asaasRecebido === 51 && de(e, 'Caio').numeros.join(',') === antes.Caio, 'devolve R$ 2 a quem pagou R$ 53: fica com R$ 51, pago e com o mesmo número', [r, de(e, 'Caio')]);
// estorno feito direto no Asaas até o acerto também não desmarca; abaixo do acerto, sim
await post(M + '/_estorno', { payId: pay.Fabio, value: 2 });
e = await est(); ok(de(e, 'Fabio').pago && de(e, 'Fabio').asaasRecebido === 51 && de(e, 'Fabio').numeros.join(',') === antes.Fabio, 'estorno de R$ 2 feito no Asaas: continua pago');
await post(M + '/_estorno', { payId: pay.Fabio, value: 1 });
e = await est(); ok(!de(e, 'Fabio').pago && de(e, 'Fabio').numeros.length === 0, 'estorno que deixa abaixo do acerto tira o pago', de(e, 'Fabio'));
// quem paga R$ 53 agora entra como pago, com R$ 2 a devolver
await post(M + '/_pay', { qrId: await qrDe(tk.Davi), notify: true });
e = await est(); ok(de(e, 'Davi').pago && de(e, 'Davi').pagoValor === 53 && de(e, 'Davi').acerto === 51, 'quem paga R$ 53 depois: pago, com R$ 2 a devolver', de(e, 'Davi'));
// tirar o acerto volta à referência da cota de hoje
r = await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 53, cotaAcerto: null }); e = await est();
ok(e.site.cotaAcerto === null && de(e, 'Ana').acerto === 106 && de(e, 'Ana').pago, 'sem valor de acerto, volta a comparar com a cota de hoje; ninguém perde o pago');
console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK');
process.exit(falhas ? 1 : 0);
