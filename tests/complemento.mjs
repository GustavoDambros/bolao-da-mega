// Roda com: bash tests/roda.sh complemento   (sobe o Asaas simulado e o wrangler dev com banco novo)
// Complemento do acerto: quem pagou menos que o valor de acerto vê no link o Pix da diferença exata e continua pago o tempo todo.
// Quem pagou mais só vê o aviso de devolução quando o organizador liga essa opção.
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
const qrDe = (pix) => pix.match(/QR\d+/)[0];
const MSG = 'Conseguimos colocar mais 1 jogo! A cota ficou em R$ 51.';

const tk = {};
for (const [nome, cotas] of [['Ana Souza', 2], ['Bia Lima', 1], ['Caio Reis', 1], ['Davi Luz', 1], ['Eva Dias', 1], ['Fabio Melo', 1]])
  tk[nome.split(' ')[0]] = (await post(W + '/api/inscricao', { nome, telefone: '119999900' + (10 + Object.keys(tk).length), cotas })).d.token;
await adm('/api/admin/asaas/conectar', { email: 't@example.com' });
await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 49 }); await adm('/api/admin/plano', { dezenas: 7, jogos: 8 });
const qrVelho = {};
for (const n of ['Ana', 'Bia']) { qrVelho[n] = qrDe((await eu(tk[n])).pix); await post(M + '/_pay', { qrId: qrVelho[n], notify: true }); }
let e = await est();
await adm('/api/admin/pago', { id: de(e, 'Eva').id, pago: true, centavos: 4900 });
await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 53 }); await adm('/api/admin/plano', { dezenas: 7, jogos: 8 });
await post(M + '/_pay', { qrId: qrDe((await eu(tk.Caio)).pix), notify: true });
e = await est();
const antes = Object.fromEntries(e.participantes.map((x) => [x.nome.split(' ')[0], x.numeros.join(',')]));

// só o valor de acerto, sem ligar a cobrança: ninguém vê complemento
await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 53, cotaAcerto: 51 });
let a = await eu(tk.Ana); ok(a.pago && a.complemento === null && a.devolucao === null, 'com o acerto definido mas a cobrança desligada, o link não mostra complemento', a.complemento);
// liga a cobrança do complemento
let r = await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 53, acertoCobrar: true, acertoMsg: MSG });
e = await est(); ok(r.s === 200 && e.site.acertoCobrar === true && e.site.acertoMsg === MSG && e.site.cotaAcerto === 51 && e.site.acertoDevolver === false, 'cobrança do complemento ligada, com a mensagem', e.site);
a = await eu(tk.Ana);
ok(a.pago && a.valor === 98 && a.complemento && a.complemento.falta === 4 && a.complemento.acerto === 102 && a.complemento.pago === 98 && a.complemento.cota === 51 && a.complemento.msg === MSG && /V4\.00/.test(a.complemento.pix || ''), 'Ana (2 cotas, pagou R$ 98): Pix do complemento de R$ 4, com a mensagem', a.complemento);
ok((await mock()).qrs[qrVelho.Ana].deleted === false, 'o QR do primeiro pagamento não é apagado no Asaas');
let b = await eu(tk.Bia); ok(b.complemento.falta === 2 && /V2\.00/.test(b.complemento.pix), 'Bia (1 cota): complemento de R$ 2', b.complemento);
let c = await eu(tk.Caio); ok(c.pago && c.complemento === null && c.devolucao === null, 'quem pagou R$ 53 não vê complemento nem aviso de devolução (ainda desligado)');
let d = await eu(tk.Davi); ok(!d.pago && d.complemento === null && d.valor === 53 && /V53\.00/.test(d.pix), 'quem ainda não pagou vê só o Pix normal de R$ 53');
const a2 = await eu(tk.Ana); ok(a2.complemento.pix === a.complemento.pix, 'abrir o link de novo mostra o mesmo Pix do complemento');
e = await est(); ok(['Ana', 'Bia', 'Caio', 'Eva'].every((n) => de(e, n).pago && de(e, n).numeros.join(',') === antes[n]), 'todos seguem pagos, com os mesmos números');

// Ana paga o complemento: o aviso do Asaas completa o valor
r = await post(M + '/_pay', { qrId: qrDe(a.complemento.pix), notify: true }); ok(r.d.hook === 200, 'aviso do complemento aceito');
a = await eu(tk.Ana); e = await est();
ok(a.pago && a.complemento === null && a.valor === 102 && de(e, 'Ana').asaasRecebido === 102 && de(e, 'Ana').pagoValor === 102 && de(e, 'Ana').numeros.join(',') === antes.Ana, 'complemento pago: Ana fica com R$ 102, sem nada a cobrar, mesmos números', [a.complemento, de(e, 'Ana')]);
// Bia paga e o aviso não chega: "Conferir pagamentos agora" acha
await post(M + '/_pay', { qrId: qrDe(b.complemento.pix) });
r = await adm('/api/admin/asaas/conferir', {}); e = await est();
ok(r.d.novos === 1 && de(e, 'Bia').pagoValor === 51 && (await eu(tk.Bia)).complemento === null, 'sem aviso: conferir pagamentos registra o complemento da Bia', [r.d, de(e, 'Bia')]);
// Eva foi marcada à mão (R$ 49 por fora) e paga o complemento pelo site
let ev = await eu(tk.Eva); ok(ev.pago && ev.valor === 49 && ev.complemento.falta === 2 && /V2\.00/.test(ev.complemento.pix), 'marcada à mão com R$ 49: também vê o complemento de R$ 2', ev.complemento);
await post(M + '/_pay', { qrId: qrDe(ev.complemento.pix), notify: true });
e = await est(); ev = await eu(tk.Eva);
ok(de(e, 'Eva').pago && de(e, 'Eva').pago_via === 'manual' && de(e, 'Eva').pagoValor === 51 && de(e, 'Eva').asaasRecebido === 2 && ev.complemento === null && ev.valor === 51, 'Eva: R$ 49 por fora + R$ 2 pelo Asaas = R$ 51, continua marcada à mão', de(e, 'Eva'));
// quem paga R$ 49 pelo código antigo depois do aumento e é marcado à mão com o total
const qrF = qrDe((await eu(tk.Fabio)).pix); await post(M + '/_pay', { qrId: qrF, value: 49, notify: true });
e = await est(); ok(!de(e, 'Fabio').pago && de(e, 'Fabio').asaasRecebido === 49, 'Fabio pagou R$ 49 de um Pix de R$ 53: segue pendente');
await adm('/api/admin/pago', { id: de(e, 'Fabio').id, pago: true, centavos: 4900 });
e = await est(); let f = await eu(tk.Fabio);
ok(de(e, 'Fabio').pago && de(e, 'Fabio').pagoValor === 49 && f.complemento.falta === 2, 'marcado à mão informando o total de R$ 49 (que entrou pelo Asaas): pago, com R$ 2 de complemento', [de(e, 'Fabio'), f.complemento]);

// aviso de devolução só aparece quando o organizador liga
r = await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 53, acertoDevolver: true });
c = await eu(tk.Caio); ok(c.devolucao && c.devolucao.valor === 2 && c.devolucao.pago === 53 && c.devolucao.cota === 51 && c.complemento === null, 'aviso de devolução ligado: quem pagou R$ 53 vê R$ 2 a receber', c.devolucao);
ok((await eu(tk.Ana)).devolucao === null && (await eu(tk.Davi)).devolucao === null, 'quem está certo ou ainda não pagou não vê aviso de devolução');
e = await est(); await adm('/api/admin/devolver', { id: de(e, 'Caio').id, centavos: 200 });
c = await eu(tk.Caio); ok(c.pago && c.devolucao === null && c.valor === 51, 'devolvido pelo painel: o aviso some e Caio continua pago', c);
// desligar a cobrança tira o complemento do link
await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 53, acertoCobrar: false });
ok((await eu(tk.Fabio)).complemento === null, 'cobrança desligada: o complemento some do link');
e = await est(); const todos = e.participantes.flatMap((x) => x.numeros);
ok(new Set(todos).size === todos.length && ['Ana', 'Bia', 'Caio', 'Eva'].every((n) => de(e, n).numeros.join(',') === antes[n]), 'ninguém perdeu nem trocou de número');
console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK');
process.exit(falhas ? 1 : 0);
