// Roda com: bash tests/roda.sh so-conta   (sobe o Asaas simulado e o wrangler dev com banco novo)
// "Só para quem tem conta": visitante recebe apenas os totais. Os números dos jogos, os nomes, as cotas de cada um e o ranking
// dos setores não saem do servidor sem o código pessoal; quem tem conta (pagou ou não) continua vendo tudo.
const W = 'http://127.0.0.1:8787', S = { 'x-senha': 'senha-teste-123', 'content-type': 'application/json' };
let falhas = 0;
const ok = (c, n, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + n + (c ? '' : ' -> ' + JSON.stringify(extra))); if (!c) falhas++; };
const j = async (u, o) => { const r = await fetch(u, o); const t = await r.text(); let d = {}; try { d = JSON.parse(t); } catch { /* foto */ } return { s: r.status, d, t }; };
const post = (u, b, h = { 'content-type': 'application/json' }) => j(u, { method: 'POST', headers: h, body: JSON.stringify(b) });
const adm = (p, b) => (b === undefined ? j(W + p, { headers: S }) : post(W + p, b, S));
const est = (t) => j(W + '/api/estado?' + (t === undefined ? 'v=1' : 't=' + t)); // v=1: visitante

const tA = (await post(W + '/api/inscricao', { nome: 'Ana Souza', telefone: '11999990001', cotas: 3, setor: 'RH' })).d.token;
const tB = (await post(W + '/api/inscricao', { nome: 'Bia Lima', telefone: '11999990002', cotas: 2, setor: 'Vendas' })).d.token || (await post(W + '/api/inscricao', { nome: 'Bia Lima', telefone: '11999990002', cotas: 2 })).d.token;
await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 50 }); await adm('/api/admin/plano', { dezenas: 7, jogos: 2 });
let e = (await adm('/api/admin/estado')).d; await adm('/api/admin/pago', { id: e.participantes.find((x) => x.nome === 'Ana Souza').id, pago: true });
const J = [[3, 11, 22, 33, 44, 55, 60], [1, 12, 23, 34, 45, 56, 59]];
for (let i = 0; i < 2; i++) await adm('/api/admin/jogo', { i, dezenas: J[i] });

// desligado (padrão): tudo público, como sempre foi
let v = await est();
let velha = await j(W + '/api/estado'); ok(velha.s === 200 && velha.d.participantes.length === 2, 'desligado: página antiga (sem dizer se tem conta) funciona igual');
ok(/^[a-z0-9]+$/.test(v.d.versao || '') && v.d.versao === velha.d.versao, 'resposta traz a versão da página', v.d.versao);
ok(v.d.oculto === false && v.d.participantes.length === 2 && JSON.stringify(v.d.site.jogos) === JSON.stringify(J) && v.d.setores.length >= 1, 'desligado: visitante vê jogos, pessoas e setores', v.d);

// ligado
let r = await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 50, soConta: true }); ok(r.s === 200, 'opção ligada pelo painel', r.d);
v = await est();
ok(v.s === 200 && v.d.oculto === true && v.d.site.jogos === null && v.d.participantes.length === 0 && v.d.setores.length === 0, 'visitante não recebe jogos, pessoas nem setores', v.d);
velha = await j(W + '/api/estado'); ok(velha.s === 409 && /Atualize/.test(velha.d.erro) && !/Ana|Bia/.test(velha.t), 'página antiga aberta recebe um erro (e mantém o que mostrava), sem nenhum dado', velha.d);
ok(!/Ana|Souza|Bia|Lima/.test(v.t) && !v.t.includes('33,44,55') && !v.t.includes('34,45,56'), 'nenhum nome nem número de jogo aparece na resposta crua', v.t.slice(0, 300));
ok(v.d.totalPessoas === 2 && v.d.totalPagos === 1 && v.d.totalCotas === 5 && v.d.site.jogosOcultos === 2 && v.d.plano.jogos === 2, 'visitante recebe os totais', [v.d.totalPessoas, v.d.totalPagos, v.d.totalCotas, v.d.site.jogosOcultos]);
for (const ruim of ['', 'abc', 'f'.repeat(32), tA.slice(0, 31), tA + '0', "' OR 1=1 --"]) { const x = await est(encodeURIComponent(ruim)); ok(x.d.oculto === true && x.d.site.jogos === null && x.d.participantes.length === 0, 'código inválido (' + (ruim.slice(0, 12) || 'vazio') + ') não abre nada', x.d.oculto); }
for (const [n, t] of [['quem pagou', tA], ['quem ainda não pagou', tB]]) { const x = await est(t); ok(x.d.oculto === false && JSON.stringify(x.d.site.jogos) === JSON.stringify(J) && x.d.participantes.length === 2 && x.d.setores.length >= 1, n + ' tem conta e vê tudo', x.d); }

// foto dos recibos: já exigia conta, continua exigindo
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
await fetch(W + '/api/admin/recibo', { method: 'POST', headers: { 'x-senha': 'senha-teste-123', 'content-type': 'image/png' }, body: png });
const foto = (await j(W + '/api/eu?t=' + tA)).d.recibos[0];
ok((await j(W + '/api/recibo/' + foto)).s !== 200 && (await j(W + '/api/recibo/' + foto + '?t=' + tA)).s === 200, 'foto só abre com o código pessoal');

// painel não muda; salvar sem o campo mantém; resultado do sorteio aparece sem os jogos; desligar volta ao normal
e = (await adm('/api/admin/estado')).d; ok(e.participantes.length === 2 && e.site.jogos.length === 2 && e.site.soConta === true, 'painel do organizador continua completo');
await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 50 }); ok((await est()).d.oculto === true, 'salvar o formulário sem o campo mantém a opção');
await adm('/api/admin/sorteio', { dezenas: '03 11 22 33 44 55' }); v = await est(); ok(v.d.site.sorteio && v.d.site.sorteio.dezenas.length === 6 && v.d.site.jogos === null, 'depois do sorteio, visitante vê as dezenas sorteadas, mas não os jogos', v.d.site);
await adm('/api/admin/site', { valorPrevisto: 50, cotaFixa: 50, soConta: false }); v = await est(); ok(v.d.oculto === false && v.d.participantes.length === 2 && v.d.site.jogos.length === 2, 'desligado de novo: volta a ser público');
console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK');
process.exit(falhas ? 1 : 0);
