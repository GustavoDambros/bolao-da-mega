// Roda com: bash tests/roda.sh recursos   (sobe o Asaas simulado e o wrangler dev com banco novo)
const W = 'http://127.0.0.1:8787', M = 'http://127.0.0.1:9911', S = { 'x-senha': 'senha-teste-123', 'content-type': 'application/json' };
let falhas = 0;
const ok = (c, n, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + n + (c ? '' : ' -> ' + JSON.stringify(extra))); if (!c) falhas++; };
const j = async (u, o) => { const r = await fetch(u, o); return { s: r.status, d: await r.json().catch(() => ({})), h: r.headers }; };
const post = (u, b, h = { 'content-type': 'application/json' }) => j(u, { method: 'POST', headers: h, body: JSON.stringify(b) });
const adm = (p, b) => (b === undefined ? j(W + p, { headers: S }) : post(W + p, b, S));
const eu = (t) => j(W + '/api/eu?t=' + t).then((r) => r.d);
const pub = async () => (await j(W + '/api/estado')).d;
const est = async () => (await adm('/api/admin/estado')).d;
const de = (e, n) => e.participantes.find((x) => x.nome.startsWith(n));

// setor (lista fixa)
let r = await post(W + '/api/inscricao', { nome: 'Ana Souza', telefone: '11999990001', cotas: 2, setor: 'Desenvolvimento' }); const tA = r.d.token;
r = await post(W + '/api/inscricao', { nome: 'Bia Lima', telefone: '11999990002', cotas: 3, setor: 'desenvolvimento' }); const tB = r.d.token;
r = await post(W + '/api/inscricao', { nome: 'Caio Reis', telefone: '11999990003', cotas: 1 }); const tC = r.d.token;
r = await post(W + '/api/inscricao', { nome: 'Davi Luz', telefone: '11999990004', cotas: 1, setor: 'Financeiro' }); const tD = r.d.token;
r = await post(W + '/api/inscricao', { nome: 'Zé Fora', telefone: '11999990005', cotas: 1, setor: 'Jurídico' }); ok(r.s === 400 && /lista/.test(r.d.erro), 'setor fora da lista é recusado no cadastro', r);
let p = await pub();
ok(JSON.stringify(p.listaSetores) === JSON.stringify(['Desenvolvimento', 'RH', 'Suporte', 'Fiscal/Contábil', 'Financeiro', 'Compras', 'Marketing', 'Outros']), 'site recebe a lista de setores', p.listaSetores);
ok(JSON.stringify(p.setores) === JSON.stringify([{ nome: 'Desenvolvimento', cotas: 5, pessoas: 2 }, { nome: 'Financeiro', cotas: 1, pessoas: 1 }]), 'ranking de setores ordena por cotas', p.setores);
ok((await eu(tC)).setor === '', 'setor é opcional');
r = await post(W + '/api/eu/setor', { t: tC, setor: 'Fiscal/Contábil' }); ok(r.s === 200 && (await eu(tC)).setor === 'Fiscal/Contábil', 'pessoa escolhe o próprio setor', await eu(tC));
r = await post(W + '/api/eu/setor', { t: tC, setor: 'Qualquer' }); ok(r.s === 400, 'pessoa não inventa setor');
r = await post(W + '/api/eu/setor', { t: tC, setor: 'Financeiro' });
let e = await est(); ok(JSON.stringify(e.listaSetores) === JSON.stringify(p.listaSetores), 'painel recebe a lista de setores');
await adm('/api/admin/setor', { id: de(e, 'Davi').id, setor: 'Marketing' }); ok((await eu(tD)).setor === 'Marketing', 'organizador define o setor');
r = await adm('/api/admin/setor', { id: de(e, 'Davi').id, setor: 'Outro' }); ok(r.s === 400, 'painel também só aceita setor da lista');
await adm('/api/admin/setor', { id: de(e, 'Davi').id, setor: '' }); ok((await eu(tD)).setor === '', 'organizador tira o setor');
await adm('/api/admin/setor', { id: de(e, 'Davi').id, setor: 'Financeiro' });

// meta e prazos
r = await adm('/api/admin/site', { valorPrevisto: 3 }); ok(r.s === 400, 'valor previsto abaixo de R$ 7 é recusado');
const amanha = Date.now() + 86400e3;
r = await adm('/api/admin/site', { valorPrevisto: 20, fechaEm: amanha, pagarAte: amanha + 86400e3 }); ok(r.s === 200, 'salva meta e prazos', r);
p = await pub(); ok(p.site.valorPrevisto === 20 && p.site.fechaEm === Math.floor(amanha) && p.site.pagarAte > p.site.fechaEm, 'site público recebe meta e prazos', p.site);
r = await adm('/api/admin/site', { valorPrevisto: 20, fechaEm: 'ontem', pagarAte: null }); ok(r.s === 400, 'data inválida é recusada');
ok(p.taxas === null || (p.taxas.selic > 0 && p.taxas.ipca > 0), 'taxas: ' + JSON.stringify(p.taxas));

// jogos só depois de fechar
r = await adm('/api/admin/jogo', { i: 0, dezenas: [1, 2, 3, 4, 5, 6] }); ok(r.s === 400, 'números dos jogos só depois de escolher os jogos');
r = await adm('/api/admin/registrado', { feito: true }); ok(r.s === 400, 'bolão feito só depois de fechar');
await adm('/api/admin/asaas/conectar', { email: 't@example.com' });
r = await adm('/api/admin/plano', { dezenas: 7, jogos: 2 }); ok(r.s === 200, 'plano: 2 jogos de 7 dezenas (R$ 84 / 7 cotas = R$ 12)', r);
r = await adm('/api/admin/jogo', { i: 2, dezenas: [1, 2, 3, 4, 5, 6, 7] }); ok(r.s === 400, 'não existe jogo 3 num bolão de 2 jogos', r);
r = await adm('/api/admin/jogo', { i: 1, dezenas: [1, 2, 3, 4, 5, 6] }); ok(r.s === 400 && /jogo 2/.test(r.d.erro), 'exige a quantidade certa de dezenas', r);
r = await adm('/api/admin/jogo', { i: 0, dezenas: [1, 2, 3, 4, 5, 6, 61] }); ok(r.s === 400, 'recusa dezena acima de 60', r);
r = await adm('/api/admin/jogo', { i: 0, dezenas: [1, 2, 3, 4, 5, 6, 6] }); ok(r.s === 400, 'recusa dezena repetida', r);
r = await adm('/api/admin/jogo', { i: 1, dezenas: [7, 6, 5, 4, 3, 2, 1] }); ok(r.s === 200, 'salva o jogo 2 primeiro', r);
p = await pub(); ok(JSON.stringify(p.site.jogos) === '[null,[1,2,3,4,5,6,7]]', 'um jogo por vez: o site recebe só o que já foi preenchido', p.site.jogos);
r = await adm('/api/admin/jogo', { i: 0, dezenas: [10, 5, 33, 41, 7, 60, 22] }); ok(r.s === 200, 'salva o jogo 1', r);
p = await pub(); ok(JSON.stringify(p.site.jogos) === '[[5,7,10,22,33,41,60],[1,2,3,4,5,6,7]]', 'jogos ordenados no site', p.site.jogos);
r = await adm('/api/admin/jogo', { i: 1, dezenas: [] }); p = await pub(); ok(JSON.stringify(p.site.jogos) === '[[5,7,10,22,33,41,60],null]', 'apaga um jogo sem mexer no outro', p.site.jogos);
await adm('/api/admin/jogo', { i: 1, dezenas: [1, 2, 3, 4, 5, 6, 7] });

// pagamentos, números, bolão feito, entrega
e = await est();
for (const n of ['Ana', 'Bia', 'Caio']) await adm('/api/admin/pago', { id: de(e, n).id, pago: true });
r = await adm('/api/admin/entrega', { id: de(e, 'Davi').id, entregue: true }); ok(r.s === 400, 'não entrega recibo de quem não pagou', r);
r = await adm('/api/admin/registrado', { feito: true }); ok(r.s === 200, 'marca o bolão como feito');
p = await pub(); ok(p.site.registradoEm > 0, 'site avisa que o bolão foi feito');
let a = await eu(tA); ok(a.pago && a.numeros.join() === '1,2' && a.entregueEm === null && a.pagoEm > 0, 'Ana: paga, cotas 1 e 2, recibo ainda não entregue', a);
r = await adm('/api/admin/entrega', { id: de(e, 'Ana').id, entregue: true }); ok(r.s === 200, 'entrega para Ana');
a = await eu(tA); ok(a.entregueEm > 0, 'Ana vê que recebeu');
e = await est(); ok(de(e, 'Ana').entregue_em > 0 && de(e, 'Ana').setor === 'Desenvolvimento' && !de(e, 'Bia').entregue_em, 'painel: entregas e setor por pessoa');
await adm('/api/admin/entrega', { id: de(e, 'Ana').id, entregue: false }); ok((await eu(tA)).entregueEm === null, 'desfaz a entrega');

// recibos
const png = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='), (c) => c.charCodeAt(0));
r = await j(W + '/api/admin/recibo', { method: 'POST', headers: { 'x-senha': 'senha-teste-123', 'content-type': 'image/png' }, body: png }); ok(r.s === 200, 'envia foto do recibo', r);
r = await j(W + '/api/admin/recibo', { method: 'POST', headers: { 'x-senha': 'senha-teste-123', 'content-type': 'application/pdf' }, body: png }); ok(r.s === 400, 'recibo só aceita imagem');
r = await j(W + '/api/admin/recibo', { method: 'POST', headers: { 'content-type': 'image/png' }, body: png }); ok(r.s === 401, 'recibo exige senha');
a = await eu(tA); ok(a.recibos.length === 1, 'participante recebe a lista de recibos', a.recibos);
let f = await fetch(W + '/api/recibo/' + a.recibos[0] + '?t=' + tA); ok(f.status === 200 && f.headers.get('content-type') === 'image/png' && (await f.arrayBuffer()).byteLength === png.length, 'participante vê a foto');
f = await fetch(W + '/api/recibo/' + a.recibos[0]); ok(f.status === 404, 'sem link pessoal não vê a foto');
f = await fetch(W + '/api/recibo/' + a.recibos[0] + '?t=' + 'f'.repeat(32)); ok(f.status === 404, 'link inventado não vê a foto');
f = await fetch(W + '/api/admin/recibo/' + a.recibos[0], { headers: S }); ok(f.status === 200, 'painel vê a foto');
await adm('/api/admin/recibo/remover', { id: a.recibos[0] }); ok((await eu(tA)).recibos.length === 0, 'apaga a foto');

// resultado
r = await adm('/api/admin/sorteio', { dezenas: '01 02 03 04 05' }); ok(r.s === 400, 'resultado precisa de 6 dezenas');
r = await adm('/api/admin/sorteio', { dezenas: '5 7 10 22 1 2', premio: 700 }); ok(r.s === 200, 'publica resultado', r);
p = await pub(); ok(JSON.stringify(p.site.sorteio.dezenas) === '[1,2,5,7,10,22]' && p.site.sorteio.premio === 700, 'resultado no site', p.site.sorteio);
await adm('/api/admin/sorteio', { dezenas: '' }); ok((await pub()).site.sorteio === null, 'apaga o resultado');

// trocar o plano invalida os números registrados
await adm('/api/admin/plano', { dezenas: 6, jogos: 9 }); ok((await pub()).site.jogos === null, 'trocar o formato dos jogos apaga os números antigos');
// rotas do app
f = await fetch(W + '/manifest.webmanifest'); let mf = await f.json(); ok(f.headers.get('content-type').startsWith('application/manifest+json') && mf.start_url === '/' && mf.display === 'standalone' && mf.icons.length === 3, 'manifest padrão', mf);
mf = await (await fetch(W + '/manifest.webmanifest?t=' + tA)).json(); ok(mf.start_url === '/p/' + tA, 'manifest abre no link pessoal');
mf = await (await fetch(W + '/manifest.webmanifest?t=../x')).json(); ok(mf.start_url === '/', 'manifest ignora token inválido');
f = await fetch(W + '/sw.js'); ok(f.status === 200 && f.headers.get('content-type').includes('javascript') && (await f.text()).includes('skipWaiting'), 'service worker');
for (const i of ['/icon-192.png', '/icon-512.png', '/apple-touch-icon.png']) { f = await fetch(W + i); const b = new Uint8Array(await f.arrayBuffer()); ok(f.status === 200 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47, 'ícone ' + i + ' (' + b.length + ' bytes)'); }
for (const x of ['/', '/admin', '/cartaz']) ok((await fetch(W + x)).status === 200, 'página ' + x);
console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK');
process.exit(falhas ? 1 : 0);
