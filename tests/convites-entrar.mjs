// Roda com: bash tests/roda.sh convites-entrar   (sobe o Asaas simulado e o wrangler dev com banco novo)
const W = 'http://127.0.0.1:8787', S = { 'x-senha': 'senha-teste-123', 'content-type': 'application/json' };
let falhas = 0;
const ok = (c, n, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + n + (c ? '' : ' -> ' + JSON.stringify(extra))); if (!c) falhas++; };
const j = async (u, o) => { const r = await fetch(u, o); return { s: r.status, d: await r.json().catch(() => ({})) }; };
const post = (u, b, h = { 'content-type': 'application/json' }) => j(u, { method: 'POST', headers: h, body: JSON.stringify(b) });
const adm = (p, b) => (b === undefined ? j(W + p, { headers: S }) : post(W + p, b, S));
const eu = (t) => j(W + '/api/eu?t=' + t).then((r) => r.d);
const est = async () => (await adm('/api/admin/estado')).d;
const de = (e, n) => e.participantes.find((x) => x.nome.startsWith(n));

const tA = (await post(W + '/api/inscricao', { nome: 'Ana Maria Souza', telefone: '11999990001', cotas: 2 })).d.token;
let a = await eu(tA);
ok(/^[a-f0-9]{16}$/.test(a.convite) && a.convite !== tA && a.indicados.length === 0 && a.indicadoPor === null, 'cada pessoa tem um código de convite, diferente do link pessoal', a);
let r = await j(W + '/api/convite?c=' + a.convite); ok(r.s === 200 && r.d.nome === 'Ana Souza', 'o link de convite mostra de quem é', r);
r = await j(W + '/api/convite?c=' + '0'.repeat(16)); ok(r.s === 404, 'código que não existe = 404');
ok((await fetch(W + '/c/' + a.convite)).status === 200 && (await fetch(W + '/c/xyz')).status === 404, 'página do link de convite abre');
ok((await j(W + '/api/eu?t=' + a.convite)).s === 404 && (await j(W + '/api/eu?t=' + a.convite + a.convite)).s === 404, 'o código de convite não abre a conta de ninguém');
const tB = (await post(W + '/api/inscricao', { nome: 'Bia Lima', telefone: '11999990002', cotas: 3, convite: a.convite })).d.token;
const tC = (await post(W + '/api/inscricao', { nome: 'Caio Reis', telefone: '1199990003', cotas: 1, convite: a.convite })).d.token;
const tD = (await post(W + '/api/inscricao', { nome: 'Davi Luz', telefone: '11999990004', cotas: 1, convite: 'f'.repeat(16) })).d.token;
a = await eu(tA);
ok(JSON.stringify(a.indicados) === JSON.stringify([{ nome: 'Bia Lima', cotas: 3, pago: null, numeros: [] }, { nome: 'Caio Reis', cotas: 1, pago: null, numeros: [] }]), 'quem convidou vê quem entrou pelo link', a.indicados);
ok((await eu(tB)).indicadoPor === 'Ana Souza' && (await eu(tD)).indicadoPor === null && (await eu(tB)).indicados.length === 0, 'convidado vê de quem foi o convite; convite inválido é ignorado');
let e = await est(); ok(de(e, 'Bia').indicado_por === de(e, 'Ana').id && !de(e, 'Davi').indicado_por, 'painel recebe quem convidou quem');
await adm('/api/admin/plano', { dezenas: 6, jogos: 10 }); await adm('/api/admin/pago', { id: de(e, 'Bia').id, pago: true });
a = await eu(tA); ok(a.indicados[0].pago === true && a.indicados[0].numeros.join() === '1,2,3' && a.indicados[1].pago === false, 'com o pagamento aberto, mostra quem pagou e os números das cotas', a.indicados);
await adm('/api/admin/remover', { id: de(e, 'Ana').id }); ok((await eu(tB)).indicadoPor === null, 'se quem convidou sai, o convidado continua sem vínculo');

// entrar pelo WhatsApp
r = await post(W + '/api/entrar', { telefone: '(11) 99999-0002' }); ok(r.s === 200 && r.d.token === tB, 'entra com o WhatsApp da inscrição', r);
ok((await eu(tB)).acessoTelEm > 0 && (await eu(tD)).acessoTelEm === null, 'a entrada pelo telefone fica registrada');
r = await post(W + '/api/entrar', { telefone: '11 9 9999-0003' }); ok(r.s === 200 && r.d.token === tC, 'acha quem se inscreveu com 8 dígitos digitando com o 9', r);
r = await post(W + '/api/entrar', { telefone: '1199990004' }); ok(r.s === 200 && r.d.token === tD, 'e quem se inscreveu com 9 digitando sem ele', r);
r = await post(W + '/api/entrar', { telefone: '123' }); ok(r.s === 404, 'número inválido = não achou');
for (let i = 0; i < 7; i++) r = await post(W + '/api/entrar', { telefone: '1198888000' + i });
ok(r.s === 404, 'até 8 erros responde normalmente', r);
r = await post(W + '/api/entrar', { telefone: '11988880009' }); ok(r.s === 429, 'no nono erro bloqueia', r);
r = await post(W + '/api/entrar', { telefone: '11999990002' }); ok(r.s === 429, 'bloqueado, nem número certo entra (até passar o tempo)', r);
console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK');
process.exit(falhas ? 1 : 0);
