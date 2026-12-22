import qrcode from 'qrcode-generator';
import { paginaPublica, paginaAdmin, paginaCartaz } from './pages.js';
import { ICONES } from './icons.js';

const MAX_COTAS = 100;
const MAX_PESSOAS = 150;
const MAX_ARQ = 1_500_000;
const TIPOS_ARQ = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const TIPOS_IMG = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_RECIBOS = 20;

// ---------- respostas ----------
const SEC = {
  'x-frame-options': 'DENY',
  'referrer-policy': 'no-referrer',
  'x-content-type-options': 'nosniff',
};
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'";
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...SEC } });
const html = (h) => new Response(h, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'content-security-policy': CSP, ...SEC } });
const erro = (msg, s = 400) => json({ erro: msg }, s);

// ---------- utilidades ----------
const agora = () => Date.now();
const rid = (n = 16) => [...crypto.getRandomValues(new Uint8Array(n))].map((x) => x.toString(16).padStart(2, '0')).join('');
const comb = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
// ---------- configuração do bolão: tudo o que muda de um bolão para outro vem das variáveis do wrangler.jsonc ----------
const listaDe = (s) => String(s || '').split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
function evento(env) {
  const em = Date.parse(env.SORTEIO_EM || '');
  const zap = String(env.WHATSAPP || '').replace(/\D/g, '');
  return {
    titulo: env.TITULO || 'Bolão da Mega-Sena', // nome que aparece no site, no app e nas mensagens
    sorteioEm: Number.isFinite(em) ? em : null, // data e hora do sorteio (para a contagem regressiva)
    sorteioTxt: env.SORTEIO_TXT || '', // a mesma data por extenso, como deve aparecer
    apostasTxt: env.APOSTAS_ATE_TXT || '', // até quando a Caixa aceita apostas
    premio: Number(env.PREMIO) > 0 ? Number(env.PREMIO) : null, // prêmio estimado, em reais
    premioTxt: env.PREMIO_TXT || '', // o prêmio por extenso
    premioNota: env.PREMIO_NOTA || '', // complemento do prêmio (ex.: "que não acumula")
    notaRodape: env.NOTA_RODAPE || '', // observação no fim do "Combinado"
    precoAposta: Number(env.PRECO_APOSTA) > 0 ? Number(env.PRECO_APOSTA) : 6, // preço da aposta simples de 6 dezenas
    ddd: zap.length >= 12 ? zap.slice(2, 4) : '11', // DDD usado nos exemplos de telefone
    setorRotulo: env.SETOR_ROTULO || 'Setor na empresa', // nome do campo de grupo (ex.: "Turma", "Equipe")
    setorFora: env.SETOR_FORA || 'Não sou da empresa', // opção de quem não é de nenhum grupo
  };
}
const preco = (env, d) => comb(d, 6) * evento(env).precoAposta;
// texto sem acento para mandar ao Asaas (descrição do Pix e nome do webhook)
const semAcentoSimples = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 37);
const limpaNome = (s) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
const limpaTel = (s) => {
  let t = String(s ?? '').replace(/\D/g, '');
  if (t.length === 10 || t.length === 11) t = '55' + t;
  return t;
};
const limpaSetor = (s) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);
const chaveSetor = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]/g, '').toLowerCase();
// Setores (ou turmas, equipes...): lista da variável SETORES, separada por vírgula. A pessoa escolhe um; vazio = sem setor.
// Sem a variável, o campo de setor nem aparece.
const setoresDe = (env) => listaDe(env.SETORES);
// devolve o nome da lista, null para "sem setor" ou undefined se não for um setor da lista
function setorDe(env, bruto) {
  const s = limpaSetor(bruto);
  if (!s) return null;
  return setoresDe(env).find((x) => chaveSetor(x) === chaveSetor(s));
}
const telOk = (t) => /^55\d{10,11}$/.test(t);
const intEntre = (v, a, b) => { const n = Math.floor(Number(v)); return Number.isFinite(n) && n >= a && n <= b ? n : null; };
const nomeCurto = (n) => { const p = String(n).split(' ').filter(Boolean); return p.length > 1 ? p[0] + ' ' + p[p.length - 1] : p[0] || ''; }; // primeiro nome + último sobrenome

async function lerJson(req) {
  try { return await req.json(); } catch { return null; }
}

// Pix "copia e cola" estático (padrão BR Code do Banco Central)
const semAcento = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 ]/g, '').toUpperCase().trim();
const campo = (id, v) => id + String(v.length).padStart(2, '0') + v;
function crc16(s) {
  let c = 0xffff;
  for (let i = 0; i < s.length; i++) {
    c ^= s.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff;
  }
  return c.toString(16).toUpperCase().padStart(4, '0');
}
function pix(env, valor, txid = '***') {
  const nome = semAcento(env.PIX_NOME).slice(0, 25).trim();
  const cidade = semAcento(env.PIX_CIDADE).slice(0, 15).trim();
  const p = campo('00', '01') + campo('26', campo('00', 'br.gov.bcb.pix') + campo('01', env.PIX_CHAVE)) + campo('52', '0000') + campo('53', '986') + campo('54', valor.toFixed(2)) + campo('58', 'BR') + campo('59', nome) + campo('60', cidade) + campo('62', campo('05', txid)) + '6304';
  return p + crc16(p);
}

// ---------- dados ----------
async function lerEstado(env) {
  const r = await env.DB.prepare("SELECT v FROM config WHERE k='estado'").first();
  return r ? JSON.parse(r.v) : { fase: 'inscricoes', plano: null, valorCota: 0, cotas: 0 };
}
const salvarEstado = (env, e) => env.DB.prepare("INSERT INTO config(k,v) VALUES('estado',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(JSON.stringify(e)).run();
async function totalCotas(env, excetoId = '') {
  const r = await env.DB.prepare('SELECT COALESCE(SUM(cotas),0) AS t, COUNT(*) AS n FROM participantes WHERE id<>?').bind(excetoId).first();
  return { t: Number(r.t), n: Number(r.n) };
}
const valorDe = (cotas, est) => (est.fase === 'pagamento' ? Math.round(cotas * est.valorCota * 100) / 100 : 0);
// Valor de acerto: quando a cota mudou no meio do caminho, é o valor final que todos devem ter pago por cota (site.cotaAcerto).
// Serve para o painel mostrar quanto cobrar de quem pagou menos e quanto devolver a quem pagou mais. Sem ele, vale o valor da cota.
const acertoCent = (cotas, est, site) => Math.round(cotas * (Number(site?.cotaAcerto) > 0 ? Number(site.cotaAcerto) : est.fase === 'pagamento' ? est.valorCota : 0) * 100);
// Quanto a pessoa realmente pagou, em centavos. Pelo Asaas: o que entrou, menos o devolvido. Marcada à mão: o valor anotado
// por fora na hora (pago_centavos) mais o que entrou pelo Asaas; sem anotação, o valor da cota de hoje. Assim, se a cota muda depois, quem pagou R$ 49 continua em R$ 49.
const pagoCent = (p, asaasCent, est) => (p.pago_via === 'asaas' ? Number(asaasCent || 0) : p.pago_centavos === null || p.pago_centavos === undefined ? Math.max(Math.round(valorDe(p.cotas, est) * 100), Number(asaasCent || 0)) : p.pago_centavos + Number(asaasCent || 0));
const recebidoAsaas = async (env, pid) => Number((await env.DB.prepare("SELECT COALESCE(SUM(MAX(valor_centavos-estornado_centavos,0)),0) AS t FROM pagamentos WHERE participante_id=? AND status IN ('RECEIVED','CONFIRMED')").bind(pid).first()).t);
async function lerCfg(env, k) {
  const r = await env.DB.prepare('SELECT v FROM config WHERE k=?').bind(k).first();
  return r ? JSON.parse(r.v) : null;
}
const salvarCfg = (env, k, v) => env.DB.prepare('INSERT INTO config(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').bind(k, JSON.stringify(v)).run();

// ---------- extras do site: meta, prazos, jogos registrados e resultado ----------
const SITE0 = { valorPrevisto: null, cotaFixa: null, cotaAcerto: null, acertoCobrar: false, acertoDevolver: false, acertoMsg: '', soConta: false, metaCotas: null, metaDezenas: null, fechaEm: null, pagarAte: null, jogos: null, sorteio: null, registradoEm: null };
const lerSite = async (env) => ({ ...SITE0, ...((await lerCfg(env, 'site')) || {}) });
// data em milissegundos; null apaga; undefined = inválida
const lerData = (v) => { if (v === null || v === undefined || v === '') return null; const n = Number(v); return Number.isFinite(n) && n > 1.7e12 && n < 2.1e12 ? Math.floor(n) : undefined; };
// "01 02 03" -> [1,2,3]: exatamente qtd dezenas, de 1 a 60, sem repetir
function lerDezenas(txt, qtd) {
  const ns = String(txt ?? '').split(/[^0-9]+/).filter(Boolean).map(Number);
  if (ns.length !== qtd || ns.some((n) => n < 1 || n > 60) || new Set(ns).size !== ns.length) return null;
  return ns.sort((a, b) => a - b);
}
// Selic (meta) e IPCA de 12 meses, direto do Banco Central; guardadas por 12 horas
async function buscarTaxas(env) {
  const um = async (serie) => {
    const r = await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.' + serie + '/dados/ultimos/1?formato=json', { signal: AbortSignal.timeout(4000), headers: { 'user-agent': 'bolao-mega-virada/1.0' } });
    const d = await r.json(), v = Number(d?.[0]?.valor);
    if (!(v > 0 && v < 100)) throw new Error('taxa inválida na série ' + serie);
    return { v, data: String(d[0].data) };
  };
  // reserva: BrasilAPI, que repassa as mesmas taxas do Banco Central
  const reserva = async () => {
    const r = await fetch('https://brasilapi.com.br/api/taxas/v1', { signal: AbortSignal.timeout(4000), headers: { 'user-agent': 'bolao-mega-virada/1.0' } });
    const d = await r.json(), de = (n) => Number((d.find((x) => x.nome === n) || {}).valor);
    if (!(de('Selic') > 0 && de('Selic') < 100 && de('IPCA') > 0 && de('IPCA') < 100)) throw new Error('reserva sem taxas (HTTP ' + r.status + ')');
    return { selic: de('Selic'), ipca: de('IPCA'), ipcaRef: null };
  };
  const ant = (await lerCfg(env, 'taxas')) || {};
  let novo = null, falha = '';
  try {
    const [x, i] = await Promise.all([um(432), um(13522)]);
    novo = { selic: x.v, ipca: i.v, ipcaRef: i.data.slice(3), fonte: 'bcb' };
  } catch (e) { falha = 'bcb: ' + e.message; }
  if (!novo) try { novo = { ...(await reserva()), fonte: 'brasilapi' }; } catch (e) { falha += ' | brasilapi: ' + e.message; }
  if (novo) await salvarCfg(env, 'taxas', { ...novo, em: agora() });
  else { console.error('taxas', falha); await salvarCfg(env, 'taxas', { ...ant, falha, em: agora() - 11 * 3600e3 }); } // mantém as últimas e tenta de novo em 1 hora
}
async function lerTaxas(env, ctx) {
  let t = await lerCfg(env, 'taxas');
  if (!t) { await buscarTaxas(env); t = await lerCfg(env, 'taxas'); }
  else if (agora() - t.em > 12 * 3600e3) ctx.waitUntil(buscarTaxas(env));
  return t && t.selic && t.ipca ? { selic: t.selic, ipca: t.ipca, ipcaRef: t.ipcaRef } : null;
}
const idsRecibos = async (env) => (await env.DB.prepare('SELECT id FROM recibos ORDER BY em').all()).results.map((r) => r.id);
const bytes = (d) => new Uint8Array(d);
const imagem = (r) => new Response(bytes(r.dados), { headers: { 'content-type': r.tipo, 'cache-control': 'private, max-age=3600', 'content-disposition': 'inline', ...SEC } });

const ordemLista = (a, b) => (b.organizador ? 1 : 0) - (a.organizador ? 1 : 0) || b.cotas - a.cotas || String(a.nome).localeCompare(String(b.nome), 'pt-BR', { sensitivity: 'base' });

// Pagamento encerrado: prazo vencido, números escolhidos ou bolão feito. Depois disso só vê o Pix quem o organizador incluiu à mão ou liberou.
function pagamentoFechado(est, site) {
  if (est.fase !== 'pagamento') return false;
  const q = est.plano ? est.plano.jogos : 0, ok = (site.jogos || []).filter(Boolean).length;
  return !!site.registradoEm || (q > 0 && ok >= q) || (!!site.pagarAte && agora() >= site.pagarAte);
}

// ---------- número das cotas ----------
// Quem tem direito a número: quem está pago e, com o bolão fechado, o organizador (que fica com os primeiros).
// Cada um recebe os menores números livres; quem deixa de ter direito devolve os seus.
async function ajustarNumeros(env, pid, est) {
  for (let tent = 0; tent < 6; tent++) {
    const p = await env.DB.prepare('SELECT id,cotas,pago,organizador FROM participantes WHERE id=?').bind(pid).first();
    const { results } = await env.DB.prepare('SELECT n,participante_id FROM numeros ORDER BY n').all();
    const meus = results.filter((r) => r.participante_id === pid).map((r) => r.n);
    est = est || (await lerEstado(env));
    const quer = p && (p.pago || (p.organizador && est.fase === 'pagamento')) ? p.cotas : 0;
    if (meus.length === quer) return;
    if (meus.length > quer) {
      const sai = meus.slice(quer);
      await env.DB.prepare('DELETE FROM numeros WHERE participante_id=? AND n>=?').bind(pid, sai[0]).run();
      return;
    }
    const usados = new Set(results.map((r) => r.n)), novos = [];
    for (let n = 1; novos.length < quer - meus.length; n++) if (!usados.has(n)) novos.push(n);
    // INSERT OR IGNORE: se dois pagamentos chegarem juntos e disputarem o mesmo número, um deles tenta de novo
    await env.DB.batch(novos.map((n) => env.DB.prepare('INSERT OR IGNORE INTO numeros (n,participante_id) VALUES (?,?)').bind(n, pid)));
  }
}
const numerosDe = async (env, pid) => (await env.DB.prepare('SELECT n FROM numeros WHERE participante_id=? ORDER BY n').bind(pid).all()).results.map((r) => r.n);

// ---------- Asaas (Pix com confirmação automática) ----------
// Ligado quando existe o secret ASAAS_API_KEY. Sem ele, vale o Pix estático da PIX_CHAVE.
const PAGOS = ['RECEIVED', 'CONFIRMED'];
const EM_ESTORNO = ['REFUNDED', 'REFUND_REQUESTED', 'REFUND_IN_PROGRESS'];
// O que guardar de uma cobrança do Asaas. Estornos vêm na lista "refunds" e o valor original da cobrança não muda:
// conta como devolvido tudo o que não foi cancelado (concluído ou em andamento). Num estorno parcial o resto continua
// recebido, seja qual for o status que o Asaas dê à cobrança; por isso ele é guardado como RECEIVED com o valor devolvido ao lado.
// "pedido" é o total já devolvido que o painel espera depois de uma devolução pedida por ele (botão "Devolver"): vale enquanto
// o Asaas ainda não mostra essa devolução na lista, para o mesmo valor não ser devolvido duas vezes.
function resumoPagamento(pay, pedido = 0) {
  const valor = Math.round(Number(pay.value || 0) * 100);
  const lista = Array.isArray(pay.refunds) ? pay.refunds : [];
  const noAsaas = lista.filter((x) => x && x.status !== 'CANCELLED').reduce((t, x) => t + Math.max(0, Math.round(Number(x.value || 0) * 100)), 0);
  const estornado = Math.max(noAsaas, pedido);
  let status = pay.deleted ? 'DELETED' : String(pay.status || '');
  if (EM_ESTORNO.includes(status) && estornado > 0 && estornado < valor) status = 'RECEIVED';
  return { valor, estornado, status, noAsaas, itens: lista.length };
}
const INTERVALO_CONFERE = 120_000;
const asaasAtivo = (env) => !!env.ASAAS_API_KEY;
async function asaas(env, metodo, caminho, corpo) {
  const r = await fetch((env.ASAAS_URL || 'https://api.asaas.com/v3') + caminho, {
    method: metodo,
    signal: AbortSignal.timeout(10000), // Asaas fora do ar ou lento: desiste em 10 s em vez de travar a página
    headers: { access_token: env.ASAAS_API_KEY, 'user-agent': 'bolao-mega-virada/1.0', ...(corpo ? { 'content-type': 'application/json' } : {}) },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error('Asaas respondeu ' + r.status + (d.errors?.[0]?.description ? ': ' + d.errors[0].description : ''));
    e.status = r.status;
    throw e;
  }
  return d;
}
async function chavePixAsaas(env) {
  const cfg = (await lerCfg(env, 'asaas')) || {};
  if (cfg.addressKey) return cfg.addressKey;
  const ks = await asaas(env, 'GET', '/pix/addressKeys?status=ACTIVE&limit=10');
  const key = ks.data?.[0]?.key;
  if (!key) throw new Error('A conta Asaas não tem chave Pix ativa.');
  await salvarCfg(env, 'asaas', { ...cfg, addressKey: key });
  return key;
}
// QR Code Pix do Asaas para o valor exato do participante. Mudou o valor, gera outro e invalida o antigo.
async function cobrancaDe(env, part, valor) {
  const cent = Math.round(valor * 100);
  const atual = await env.DB.prepare('SELECT * FROM cobrancas WHERE participante_id=? AND ativo=1 AND valor_centavos=? ORDER BY criado_em DESC LIMIT 1').bind(part.id, cent).first();
  if (atual) return atual;
  const q = await asaas(env, 'POST', '/pix/qrCodes/static', {
    addressKey: await chavePixAsaas(env), description: semAcentoSimples(evento(env).titulo), value: cent / 100,
    format: 'ALL', allowsMultiplePayments: false, externalReference: part.id,
  });
  if (!q.id || !q.payload) throw new Error('Asaas não devolveu o QR Code.');
  // QR antigo que já recebeu pagamento fica como está no Asaas (é o registro do Pix); os outros são apagados
  const { results: antigas } = await env.DB.prepare('SELECT qr_id FROM cobrancas WHERE participante_id=? AND ativo=1 AND qr_id NOT IN (SELECT qr_id FROM pagamentos WHERE participante_id=?)').bind(part.id, part.id).all();
  const ts = agora();
  await env.DB.batch([
    env.DB.prepare('UPDATE cobrancas SET ativo=0 WHERE participante_id=?').bind(part.id),
    env.DB.prepare('INSERT INTO cobrancas (qr_id,participante_id,valor_centavos,payload,criado_em,conferido_em,ativo) VALUES (?,?,?,?,?,?,1)').bind(String(q.id), part.id, cent, String(q.payload), ts, ts),
  ]);
  for (const a of antigas.slice(0, 5)) await apagarQr(env, a.qr_id);
  return { qr_id: String(q.id), participante_id: part.id, valor_centavos: cent, payload: String(q.payload), criado_em: ts, conferido_em: ts, ativo: 1 };
}
const apagarQr = (env, id) => asaas(env, 'DELETE', '/pix/qrCodes/static/' + encodeURIComponent(id)).catch((e) => console.error('apagar QR', e.message));
// Marca (ou desmarca, em caso de estorno) o pago de quem foi confirmado pelo Asaas. Quem o organizador marcou à mão não é alterado.
// Vale o recebido menos o devolvido: um estorno parcial que ainda cobre o devido não tira o pago nem o número da cota.
// Só tira o pago quando saiu dinheiro (estorno ou cobrança apagada). Se o valor da cota sobe depois, quem já pagou continua pago.
async function recalcular(env, pid, saiuDinheiro = false) {
  const p = await env.DB.prepare('SELECT * FROM participantes WHERE id=?').bind(pid).first();
  if (!p) return;
  const est = await lerEstado(env);
  const devido = Math.round(valorDe(p.cotas, est) * 100);
  // para tirar o pago depois de um estorno vale o menor entre o valor da cota e o valor de acerto: devolver até o acerto não desmarca ninguém
  const piso = Math.min(devido, acertoCent(p.cotas, est, await lerSite(env)));
  const s = await env.DB.prepare("SELECT COALESCE(SUM(MAX(valor_centavos-estornado_centavos,0)),0) AS t FROM pagamentos WHERE participante_id=? AND status IN ('RECEIVED','CONFIRMED')").bind(pid).first();
  const recebido = Number(s.t);
  if (!p.pago && devido > 0 && recebido >= devido) await env.DB.prepare("UPDATE participantes SET pago=1, pago_em=?, pago_via='asaas', pago_centavos=NULL WHERE id=?").bind(agora(), pid).run();
  else if (saiuDinheiro && p.pago && p.pago_via === 'asaas' && recebido < piso) await env.DB.prepare('UPDATE participantes SET pago=0, pago_em=NULL, pago_via=NULL, pago_centavos=NULL WHERE id=?').bind(pid).run();
  else return;
  await ajustarNumeros(env, pid);
}
// link do recibo oficial do Asaas: só aceita endereço https do próprio Asaas
const reciboOk = (u) => { try { const x = new URL(String(u || '')); return x.protocol === 'https:' && /(^|\.)asaas\.com$/.test(x.hostname) ? x.href : null; } catch { return null; } };
async function registrarPagamento(env, pay, cob) {
  if (!cob && pay.pixQrCodeId) cob = await env.DB.prepare('SELECT * FROM cobrancas WHERE qr_id=?').bind(String(pay.pixQrCodeId)).first();
  if (!cob || !pay.id) return false; // cobrança de outra coisa na mesma conta Asaas
  // devolução pedida pelo painel: deixa de ser "pedido" quando o Asaas passa a mostrá-la na lista de estornos
  const ant = await env.DB.prepare('SELECT valor_centavos,estornado_centavos,status,pedido_centavos FROM pagamentos WHERE payment_id=?').bind(String(pay.id)).first();
  const pedidoAnt = Number(ant?.pedido_centavos || 0);
  const visto = resumoPagamento(pay);
  const pedido = pedidoAnt && visto.itens > 0 && visto.noAsaas >= pedidoAnt ? 0 : pedidoAnt;
  const { valor, estornado, status } = resumoPagamento(pay, pedido);
  // Com estorno, o valor guardado é o maior já visto (o original) e o líquido é o do recebimento: assim nada é descontado duas vezes
  // se o Asaas passar a mostrar a cobrança já reduzida, e a tarifa continua sendo a do pagamento.
  // Se outra devolução foi pedida pelo painel enquanto este aviso era tratado (pedido mudou), o pedido novo é preservado.
  await env.DB.prepare(`INSERT INTO pagamentos (payment_id,qr_id,participante_id,valor_centavos,status,em,recibo_url,liquido_centavos,estornado_centavos,pedido_centavos) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(payment_id) DO UPDATE SET
      valor_centavos=CASE WHEN excluded.estornado_centavos>0 THEN MAX(pagamentos.valor_centavos, excluded.valor_centavos) ELSE excluded.valor_centavos END,
      status=excluded.status, em=excluded.em,
      estornado_centavos=CASE WHEN pagamentos.pedido_centavos=? THEN excluded.estornado_centavos ELSE MAX(excluded.estornado_centavos, pagamentos.pedido_centavos) END,
      pedido_centavos=CASE WHEN pagamentos.pedido_centavos=? THEN excluded.pedido_centavos ELSE pagamentos.pedido_centavos END,
      recibo_url=COALESCE(excluded.recibo_url, pagamentos.recibo_url),
      liquido_centavos=CASE WHEN excluded.estornado_centavos>0 THEN COALESCE(pagamentos.liquido_centavos, excluded.liquido_centavos) ELSE COALESCE(excluded.liquido_centavos, pagamentos.liquido_centavos) END`)
    .bind(String(pay.id), cob.qr_id, cob.participante_id, valor, status, agora(), reciboOk(pay.transactionReceiptUrl), Number(pay.netValue) > 0 ? Math.round(Number(pay.netValue) * 100) : null, estornado, pedido, pedidoAnt, pedidoAnt).run();
  // quanto deste pagamento contava antes e quanto conta agora: se diminuiu, saiu dinheiro e o pago pode cair
  const contava = ant && PAGOS.includes(ant.status) ? Math.max(ant.valor_centavos - ant.estornado_centavos, 0) : 0;
  const conta = PAGOS.includes(status) ? Math.max((estornado > 0 && ant ? Math.max(ant.valor_centavos, valor) : valor) - estornado, 0) : 0;
  await recalcular(env, cob.participante_id, conta < contava);
  return true;
}
// Reserva para o caso de o aviso (webhook) do Asaas não chegar: pergunta ao Asaas se o QR já foi pago.
async function conferirQr(env, cob) {
  await env.DB.prepare('UPDATE cobrancas SET conferido_em=? WHERE qr_id=?').bind(agora(), cob.qr_id).run();
  const r = await asaas(env, 'GET', '/payments?limit=20&pixQrCodeId=' + encodeURIComponent(cob.qr_id));
  for (const pay of r.data || []) await registrarPagamento(env, pay, cob);
}
function tokenWebhook() {
  for (;;) {
    const t = 'whk_' + rid(24);
    let ruim = false;
    for (let i = 4; i + 3 < t.length && !ruim; i++) {
      const [a, b, c, d] = [0, 1, 2, 3].map((j) => t.charCodeAt(i + j));
      ruim = (b - a === c - b && c - b === d - c && Math.abs(b - a) <= 1);
    }
    if (!ruim) return t;
  }
}

async function porToken(env, t) {
  if (!/^[a-f0-9]{32}$/.test(t || '')) return null;
  return env.DB.prepare('SELECT * FROM participantes WHERE token=?').bind(t).first();
}

async function novaInscricao(env, { nome, telefone, cotas, manual, setor, convite }) {
  nome = limpaNome(nome);
  if (nome.length < 2) return [null, 'Coloque seu nome.'];
  const tel = limpaTel(telefone);
  if (!manual && !telOk(tel)) return [null, 'Coloque um WhatsApp com DDD.'];
  if (manual && tel && !telOk(tel)) return [null, 'Telefone inválido.'];
  const c = intEntre(cotas, 1, MAX_COTAS);
  if (!c) return [null, 'Número de cotas inválido.'];
  const st = setorDe(env, setor);
  if (st === undefined) return [null, 'Escolha um setor da lista.'];
  const { t, n } = await totalCotas(env);
  if (n >= MAX_PESSOAS) return [null, 'O bolão está cheio.'];
  if (t + c > MAX_COTAS) return [null, `O bolão tem no máximo ${MAX_COTAS} cotas. Restam ${MAX_COTAS - t}.`];
  if (tel) {
    const ja = await env.DB.prepare('SELECT 1 FROM participantes WHERE telefone=?').bind(tel).first();
    if (ja) return [null, 'Esse WhatsApp já está inscrito. Use o seu link pessoal ou fale com o organizador.'];
  }
  const p = { id: rid(8), token: rid(16) };
  // convite: o código é o id de quem convidou; código que não existe é ignorado
  const quem = /^[a-f0-9]{16}$/.test(String(convite || '')) ? await env.DB.prepare('SELECT id FROM participantes WHERE id=?').bind(convite).first() : null;
  const ts = agora();
  await env.DB.prepare('INSERT INTO participantes (id,token,nome,telefone,cotas,manual,setor,indicado_por,criado_em,atualizado_em) VALUES (?,?,?,?,?,?,?,?,?,?)')
    .bind(p.id, p.token, nome, tel || null, c, manual ? 1 : 0, st, quem ? quem.id : null, ts, ts).run();
  return [p, null];
}

// ---------- admin ----------
function igual(s, certo) {
  const a = new TextEncoder().encode(s), b = new TextEncoder().encode(certo);
  if (a.length !== b.length) return false;
  return crypto.subtle.timingSafeEqual(a, b);
}
async function autorizado(req, env) {
  const certo = env.ADMIN_SENHA || '';
  if (!certo || certo.length < 8) return false;
  return igual(req.headers.get('x-senha') || '', certo);
}

// identifica a versão da página do site: quando ela muda, as páginas que estavam abertas se atualizam sozinhas
let versaoMemo = null;
function versaoPagina(env, url) {
  if (!versaoMemo) {
    const t = paginaPublica(env.SITE_URL || url.origin, evento(env));
    let h = 5381;
    for (let i = 0; i < t.length; i++) h = (Math.imul(h, 33) ^ t.charCodeAt(i)) >>> 0;
    versaoMemo = h.toString(36);
  }
  return versaoMemo;
}

async function api(req, env, url, ctx) {
  const p = url.pathname, m = req.method;

  // público
  if (p === '/api/estado' && m === 'GET') {
    const est = await lerEstado(env), site = await lerSite(env);
    // com "só para quem tem conta" ligado, visitante recebe apenas os totais: nem os números dos jogos, nem nomes, nem cotas de ninguém
    // página aberta antes desta opção existir não diz se tem conta: recebe um erro e continua com o que já mostrava, em vez de zerar
    if (site.soConta && !url.searchParams.has('t') && !url.searchParams.has('v')) return erro('Atualize a página.', 409);
    const oculto = !!site.soConta && !(await porToken(env, url.searchParams.get('t')));
    const { results } = await env.DB.prepare('SELECT nome,cotas,pago,organizador,setor FROM participantes ORDER BY organizador DESC, cotas DESC, nome COLLATE NOCASE').all();
    const porSetor = new Map();
    for (const r of results) if (r.setor) { const x = porSetor.get(r.setor) || { nome: r.setor, cotas: 0, pessoas: 0 }; x.cotas += r.cotas; x.pessoas++; porSetor.set(r.setor, x); }
    return json({
      versao: versaoPagina(env, url), fase: est.fase, plano: est.plano, valorCota: est.fase === 'pagamento' ? est.valorCota : 0, whatsapp: env.WHATSAPP,
      site: oculto ? { ...site, jogos: null, jogosOcultos: (site.jogos || []).filter(Boolean).length } : site,
      siteUrl: env.SITE_URL, taxas: await lerTaxas(env, ctx), listaSetores: setoresDe(env),
      setores: oculto ? [] : [...porSetor.values()].sort((a, b) => b.cotas - a.cotas || b.pessoas - a.pessoas || a.nome.localeCompare(b.nome, 'pt-BR')),
      maxCotas: MAX_COTAS, totalCotas: results.reduce((s, r) => s + r.cotas, 0),
      oculto, totalPessoas: results.length, totalPagos: est.fase === 'pagamento' ? results.filter((r) => r.pago).length : 0,
      participantes: oculto ? [] : results.map((r) => ({ nome: nomeCurto(r.nome), cotas: r.cotas, pago: est.fase === 'pagamento' ? !!r.pago : null, organizador: !!r.organizador })).sort(ordemLista),
    });
  }
  if (p === '/api/inscricao' && m === 'POST') {
    const b = await lerJson(req);
    if (!b) return erro('Dados inválidos.');
    if (b.site) return json({ ok: true }); // armadilha para robôs
    // Cotas fechadas: depois que o organizador escolhe os jogos, só ele inclui ou troca gente (pelo painel)
    if ((await lerEstado(env)).fase === 'pagamento') return erro('As inscrições estão encerradas: as cotas já foram fechadas. Fale com o organizador.');
    const [novo, e] = await novaInscricao(env, { nome: b.nome, telefone: b.telefone, cotas: b.cotas, setor: b.setor, convite: b.convite });
    return e ? erro(e) : json({ token: novo.token });
  }
  // de quem é um link de convite (só o nome curto, para mostrar no cadastro)
  if (p === '/api/convite' && m === 'GET') {
    const c = url.searchParams.get('c') || '';
    const r = /^[a-f0-9]{16}$/.test(c) ? await env.DB.prepare('SELECT nome FROM participantes WHERE id=?').bind(c).first() : null;
    return r ? json({ nome: nomeCurto(r.nome) }) : erro('Convite não encontrado.', 404);
  }
  // entrar com o número de WhatsApp, para quem perdeu o link pessoal. Limite de tentativas erradas por conexão.
  if (p === '/api/entrar' && m === 'POST') {
    const b = await lerJson(req);
    const ip = req.headers.get('cf-connecting-ip') || 'local', ts = agora();
    await env.DB.prepare('DELETE FROM tentativas WHERE em<?').bind(ts - 86400e3).run();
    const erros = await env.DB.prepare('SELECT COUNT(*) AS n FROM tentativas WHERE ip=? AND em>?').bind(ip, ts - 15 * 60e3).first();
    if (Number(erros.n) >= 8) return erro('Muitas tentativas. Espere 15 minutos ou fale com o organizador.', 429);
    const tel = limpaTel(b?.telefone);
    const outro = tel.length === 13 && tel[4] === '9' ? tel.slice(0, 4) + tel.slice(5) : tel.length === 12 ? tel.slice(0, 4) + '9' + tel.slice(4) : tel; // com e sem o 9 na frente
    const r = telOk(tel) ? await env.DB.prepare('SELECT id,token FROM participantes WHERE telefone IN (?,?) ORDER BY telefone=? DESC LIMIT 1').bind(tel, outro, tel).first() : null;
    if (!r) {
      await env.DB.prepare('INSERT INTO tentativas (ip,em) VALUES (?,?)').bind(ip, ts).run();
      return erro('Não achei inscrição com esse WhatsApp. Confira o número com DDD ou fale com o organizador.', 404);
    }
    await env.DB.prepare('UPDATE participantes SET acesso_tel_em=? WHERE id=?').bind(ts, r.id).run();
    return json({ token: r.token });
  }
  if (p === '/api/eu' && m === 'GET') {
    let r = await porToken(env, url.searchParams.get('t'));
    if (!r) return erro('Link não encontrado.', 404);
    const est = await lerEstado(env);
    const valor = valorDe(r.cotas, est);
    const auto = asaasAtivo(env);
    let codigo = null, pixErro = null;
    const liberado = !!r.manual || !!r.pix_liberado;
    const site = await lerSite(env);
    const semPix = !r.pago && !liberado && pagamentoFechado(est, site);
    if (semPix) codigo = null; // prazo encerrado: não gera nem mostra o Pix
    else if (valor > 0 && !auto) codigo = pix(env, valor);
    else if (valor > 0 && !r.pago) {
      try {
        const cob = await cobrancaDe(env, r, valor);
        codigo = cob.payload;
        if (agora() - (cob.conferido_em || cob.criado_em) > INTERVALO_CONFERE) {
          await conferirQr(env, cob).catch((e) => console.error('conferir', e.message));
          r = await porToken(env, r.token);
        }
      } catch (e) {
        console.error('asaas', e.message);
        pixErro = 'Não consegui gerar o Pix agora. Tente de novo em instantes ou fale com o organizador.';
      }
    }
    // recibo oficial do Asaas; se o aviso de pagamento chegou sem o link, tenta buscar (no máximo 3 vezes)
    let reciboAsaas = null;
    if (r.pago && r.pago_via === 'asaas') {
      const g = await env.DB.prepare("SELECT payment_id,recibo_url,recibo_tent FROM pagamentos WHERE participante_id=? AND status IN ('RECEIVED','CONFIRMED') ORDER BY em DESC LIMIT 1").bind(r.id).first();
      reciboAsaas = g?.recibo_url || null;
      if (g && !reciboAsaas && auto && g.recibo_tent < 3) {
        try { reciboAsaas = reciboOk((await asaas(env, 'GET', '/payments/' + encodeURIComponent(g.payment_id))).transactionReceiptUrl); } catch (e) { console.error('recibo', e.message); }
        await env.DB.prepare('UPDATE pagamentos SET recibo_url=?, recibo_tent=recibo_tent+1 WHERE payment_id=?').bind(reciboAsaas, g.payment_id).run();
      }
    }
    const comp = await env.DB.prepare('SELECT em FROM comprovantes WHERE participante_id=?').bind(r.id).first();
    // para quem já pagou, o valor mostrado é o que a pessoa pagou, não o valor de hoje da cota
    let jaPago = r.pago ? pagoCent(r, await recebidoAsaas(env, r.id), est) / 100 : null;
    // Acerto: quem pagou menos que o valor de acerto vê o Pix do complemento; quem pagou mais vê o aviso de devolução (se o organizador ligou)
    let complemento = null, devolucao = null;
    if (r.pago && est.fase === 'pagamento' && Number(site.cotaAcerto) > 0) {
      const alvo = acertoCent(r.cotas, est, site);
      let falta = alvo - Math.round(jaPago * 100);
      if (site.acertoCobrar && falta > 0) {
        complemento = { falta: falta / 100, acerto: alvo / 100, pago: jaPago, cota: Number(site.cotaAcerto), msg: site.acertoMsg || '', pix: null, erro: null, auto };
        if (!auto) complemento.pix = pix(env, falta / 100);
        else {
          try {
            const cob = await cobrancaDe(env, r, falta / 100);
            complemento.pix = cob.payload;
            if (agora() - (cob.conferido_em || cob.criado_em) > INTERVALO_CONFERE) {
              await conferirQr(env, cob).catch((e) => console.error('conferir', e.message));
              jaPago = pagoCent(r, await recebidoAsaas(env, r.id), est) / 100;
              falta = alvo - Math.round(jaPago * 100);
              if (falta <= 0) complemento = null;
            }
          } catch (e) {
            console.error('asaas', e.message);
            complemento.erro = 'Não consegui gerar o Pix agora. Tente de novo em instantes ou fale com o organizador.';
          }
        }
      } else if (site.acertoDevolver && falta < 0) devolucao = { valor: -falta / 100, acerto: alvo / 100, pago: jaPago, cota: Number(site.cotaAcerto) };
    }
    return json({
      nome: r.nome, cotas: r.cotas, pago: !!r.pago, comprovanteEm: comp?.em || null, setor: r.setor || '',
      fase: est.fase, plano: est.plano, valorCota: est.fase === 'pagamento' ? est.valorCota : 0, valor: jaPago === null ? valor : jaPago,
      pix: codigo, pixErro, auto, pagoVia: r.pago ? r.pago_via || 'manual' : null, liberado, pixFechado: semPix,
      organizador: !!r.organizador, numeros: await numerosDe(env, r.id), pagoEm: r.pago ? r.pago_em : null, entregueEm: r.entregue_em || null,
      recibos: await idsRecibos(env), reciboAsaas, complemento, devolucao,
      // convites: o código de convite é o id; a lista mostra quem entrou pelo link desta pessoa
      convite: r.id, acessoTelEm: r.acesso_tel_em || null,
      indicadoPor: r.indicado_por ? nomeCurto(((await env.DB.prepare('SELECT nome FROM participantes WHERE id=?').bind(r.indicado_por).first()) || {}).nome || '') || null : null,
      indicados: (await env.DB.prepare('SELECT p.nome,p.cotas,p.pago,(SELECT group_concat(n) FROM numeros WHERE participante_id=p.id) AS nums FROM participantes p WHERE p.indicado_por=? ORDER BY p.criado_em').bind(r.id).all()).results
        .map((x) => ({ nome: x.nome, cotas: x.cotas, pago: est.fase === 'pagamento' ? !!x.pago : null, numeros: x.nums ? String(x.nums).split(',').map(Number).sort((a, b) => a - b) : [] })),
      chave: auto ? null : env.PIX_CHAVE, recebedor: env.PIX_NOME, whatsapp: env.WHATSAPP,
    });
  }
  if (p === '/api/eu/cotas' && m === 'POST') {
    const b = await lerJson(req);
    const r = await porToken(env, b?.t);
    if (!r) return erro('Link não encontrado.', 404);
    if (r.pago) return erro('Seu pagamento já foi confirmado. Para mudar as cotas, fale com o organizador.');
    if ((await lerEstado(env)).fase === 'pagamento') return erro('As cotas já foram fechadas. Para mudar, fale com o organizador.');
    const c = intEntre(b.cotas, 1, MAX_COTAS);
    if (!c) return erro('Número de cotas inválido.');
    const { t } = await totalCotas(env, r.id);
    if (t + c > MAX_COTAS) return erro(`O bolão tem no máximo ${MAX_COTAS} cotas. Você pode ter até ${MAX_COTAS - t}.`);
    await env.DB.prepare('UPDATE participantes SET cotas=?, atualizado_em=? WHERE id=?').bind(c, agora(), r.id).run();
    return json({ ok: true });
  }
  if (p === '/api/eu/setor' && m === 'POST') {
    const b = await lerJson(req);
    const r = await porToken(env, b?.t);
    if (!r) return erro('Link não encontrado.', 404);
    const st = setorDe(env, b.setor);
    if (st === undefined) return erro('Escolha um setor da lista.');
    await env.DB.prepare('UPDATE participantes SET setor=?, atualizado_em=? WHERE id=?').bind(st, agora(), r.id).run();
    return json({ ok: true });
  }
  if (p === '/api/eu/comprovante' && m === 'POST') {
    const r = await porToken(env, url.searchParams.get('t'));
    if (!r) return erro('Link não encontrado.', 404);
    const tipo = (req.headers.get('content-type') || '').split(';')[0].trim();
    if (!TIPOS_ARQ.includes(tipo)) return erro('Envie uma imagem (JPG, PNG) ou PDF.');
    const len = Number(req.headers.get('content-length') || 0);
    if (len > MAX_ARQ) return erro('Arquivo grande demais (máx. 1,5 MB).');
    const dados = await req.arrayBuffer();
    if (!dados.byteLength || dados.byteLength > MAX_ARQ) return erro('Arquivo vazio ou grande demais (máx. 1,5 MB).');
    await env.DB.prepare('INSERT INTO comprovantes (participante_id,tipo,dados,em) VALUES (?,?,?,?) ON CONFLICT(participante_id) DO UPDATE SET tipo=excluded.tipo, dados=excluded.dados, em=excluded.em')
      .bind(r.id, tipo, dados, agora()).run();
    return json({ ok: true });
  }

  // foto de recibo: só para quem tem link pessoal
  const mr = p.match(/^\/api\/recibo\/([a-f0-9]{16})$/);
  if (mr && m === 'GET') {
    if (!(await porToken(env, url.searchParams.get('t')))) return erro('Link não encontrado.', 404);
    const r = await env.DB.prepare('SELECT tipo,dados FROM recibos WHERE id=?').bind(mr[1]).first();
    return r ? imagem(r) : erro('Não encontrado.', 404);
  }

  // aviso de pagamento do Asaas (webhook), autenticado pelo token que o painel cadastrou lá
  if (p === '/api/asaas/webhook' && m === 'POST') {
    const certo = ((await lerCfg(env, 'asaas')) || {}).webhookToken || '';
    if (!asaasAtivo(env) || certo.length < 32 || !igual(req.headers.get('asaas-access-token') || '', certo)) return erro('Não autorizado.', 401);
    const b = await lerJson(req);
    const id = String(b?.payment?.id || '');
    if (!String(b?.event || '').startsWith('PAYMENT_') || !/^[\w-]{1,64}$/.test(id)) return json({ ok: true });
    let pay;
    try {
      pay = await asaas(env, 'GET', '/payments/' + id); // o valor e o status vêm do Asaas, não do corpo do aviso
    } catch (e) {
      if (e.status === 404) return json({ ok: true });
      throw e; // responde 500 e o Asaas tenta de novo
    }
    await registrarPagamento(env, { ...pay, pixQrCodeId: pay.pixQrCodeId || b.payment.pixQrCodeId });
    return json({ ok: true });
  }

  // admin
  if (p.startsWith('/api/admin/')) {
    if (!(await autorizado(req, env))) return erro('Senha incorreta.', 401);
    const est = await lerEstado(env);

    if (p === '/api/admin/estado' && m === 'GET') {
      const { results } = await env.DB.prepare("SELECT p.id,p.token,p.nome,p.telefone,p.cotas,p.pago,p.pago_em,p.pago_via,p.pago_centavos,p.manual,p.organizador,p.entregue_em,p.setor,p.indicado_por,p.acesso_tel_em,p.pix_liberado,p.criado_em,c.em AS comp_em,(SELECT COALESCE(SUM(MAX(g.valor_centavos-g.estornado_centavos,0)),0) FROM pagamentos g WHERE g.participante_id=p.id AND g.status IN ('RECEIVED','CONFIRMED')) AS asaas_cent,(SELECT COALESCE(SUM(MIN(g.estornado_centavos,g.valor_centavos)),0) FROM pagamentos g WHERE g.participante_id=p.id AND g.status IN ('RECEIVED','CONFIRMED')) AS estornado_cent,(SELECT COALESCE(SUM(g.valor_centavos-g.liquido_centavos),0) FROM pagamentos g WHERE g.participante_id=p.id AND g.status IN ('RECEIVED','CONFIRMED') AND g.liquido_centavos IS NOT NULL) AS tarifa_cent,(SELECT g.recibo_url FROM pagamentos g WHERE g.participante_id=p.id AND g.status IN ('RECEIVED','CONFIRMED') AND g.recibo_url IS NOT NULL ORDER BY g.em DESC LIMIT 1) AS recibo_asaas FROM participantes p LEFT JOIN comprovantes c ON c.participante_id=p.id ORDER BY p.organizador DESC, p.cotas DESC, p.nome COLLATE NOCASE").all();
      const cfg = (await lerCfg(env, 'asaas')) || {};
      const nums = {};
      for (const x of (await env.DB.prepare('SELECT n,participante_id FROM numeros ORDER BY n').all()).results) (nums[x.participante_id] ||= []).push(x.n);
      const siteAdm = await lerSite(env);
      return json({
        ...est, siteUrl: env.SITE_URL, maxCotas: MAX_COTAS,
        asaas: { ativo: asaasAtivo(env), conectado: !!cfg.webhookToken, em: cfg.em || null },
        pagamentoFechado: pagamentoFechado(est, await lerSite(env)),
        site: await lerSite(env), recibos: await idsRecibos(env), listaSetores: setoresDe(env),
        participantes: results.map((r) => ({ ...r, pago: !!r.pago, manual: !!r.manual, organizador: !!r.organizador, numeros: nums[r.id] || [], valor: valorDe(r.cotas, est), pagoValor: r.pago ? pagoCent(r, r.asaas_cent, est) / 100 : 0, acerto: acertoCent(r.cotas, est, siteAdm) / 100, asaasRecebido: Number(r.asaas_cent) / 100, asaasEstornado: Number(r.estornado_cent) / 100, asaasTarifa: Number(r.tarifa_cent) / 100, pix: est.fase === 'pagamento' && !asaasAtivo(env) ? pix(env, valorDe(r.cotas, est)) : null })).sort(ordemLista),
      });
    }
    const mra = p.match(/^\/api\/admin\/recibo\/([a-f0-9]{16})$/);
    if (mra && m === 'GET') {
      const r = await env.DB.prepare('SELECT tipo,dados FROM recibos WHERE id=?').bind(mra[1]).first();
      return r ? imagem(r) : erro('Não encontrado.', 404);
    }
    if (p === '/api/admin/recibo' && m === 'POST') {
      const tipo = (req.headers.get('content-type') || '').split(';')[0].trim();
      if (!TIPOS_IMG.includes(tipo)) return erro('Envie uma foto (JPG ou PNG).');
      if ((await idsRecibos(env)).length >= MAX_RECIBOS) return erro(`No máximo ${MAX_RECIBOS} fotos. Remova alguma para enviar outra.`);
      const dados = await req.arrayBuffer();
      if (!dados.byteLength || dados.byteLength > MAX_ARQ) return erro('Foto vazia ou grande demais (máx. 1,5 MB).');
      await env.DB.prepare('INSERT INTO recibos (id,tipo,dados,em) VALUES (?,?,?,?)').bind(rid(8), tipo, dados, agora()).run();
      return json({ ok: true });
    }
    const b = m === 'POST' ? (await lerJson(req)) || {} : {};
    if (p === '/api/admin/recibo/remover' && m === 'POST') {
      await env.DB.prepare('DELETE FROM recibos WHERE id=?').bind(String(b.id || '')).run();
      return json({ ok: true });
    }
    if (p === '/api/admin/site' && m === 'POST') {
      const site = await lerSite(env);
      const v = b.valorPrevisto === null || b.valorPrevisto === '' || b.valorPrevisto === undefined ? null : Number(b.valorPrevisto);
      if (v !== null && !(v >= 7 && v <= 1000)) return erro('O valor previsto por cota fica entre R$ 7 e R$ 1.000.');
      const f = lerData(b.fechaEm), g = lerData(b.pagarAte);
      if (f === undefined || g === undefined) return erro('Data inválida.');
      const mc = b.metaCotas === null || b.metaCotas === '' || b.metaCotas === undefined ? null : intEntre(b.metaCotas, 2, MAX_COTAS);
      if (b.metaCotas !== null && b.metaCotas !== '' && b.metaCotas !== undefined && mc === null) return erro(`A meta de cotas fica entre 2 e ${MAX_COTAS}.`);
      const md = b.metaDezenas === null || b.metaDezenas === '' || b.metaDezenas === undefined ? null : intEntre(b.metaDezenas, 6, 15);
      if (b.metaDezenas !== null && b.metaDezenas !== '' && b.metaDezenas !== undefined && md === null) return erro('As metas por jogo usam de 6 a 15 dezenas.');
      // valor fixo da cota: se o campo não vier, fica como está
      const cf = b.cotaFixa === undefined ? site.cotaFixa : b.cotaFixa === null || b.cotaFixa === '' ? null : Number(b.cotaFixa);
      if (cf !== null && !(cf >= 7 && cf <= 1000)) return erro('O valor fixo da cota fica entre R$ 7 e R$ 1.000.');
      const ca = b.cotaAcerto === undefined ? site.cotaAcerto ?? null : b.cotaAcerto === null || b.cotaAcerto === '' ? null : Number(b.cotaAcerto);
      const soConta = b.soConta === undefined ? !!site.soConta : !!b.soConta; // jogos e cotas só para quem tem conta
      const acCobrar = b.acertoCobrar === undefined ? !!site.acertoCobrar : !!b.acertoCobrar;
      const acDevolver = b.acertoDevolver === undefined ? !!site.acertoDevolver : !!b.acertoDevolver;
      const acMsg = b.acertoMsg === undefined ? site.acertoMsg || '' : String(b.acertoMsg ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 280);
      if (ca !== null && !(ca >= 7 && ca <= 1000)) return erro('O valor de acerto da cota fica entre R$ 7 e R$ 1.000.');
      await salvarCfg(env, 'site', { ...site, valorPrevisto: v === null ? null : Math.round(v * 100) / 100, cotaFixa: cf === null ? null : Math.round(cf * 100) / 100, cotaAcerto: ca === null ? null : Math.round(ca * 100) / 100, acertoCobrar: acCobrar, acertoDevolver: acDevolver, acertoMsg: acMsg, soConta, metaCotas: mc, metaDezenas: md, fechaEm: f, pagarAte: g });
      return json({ ok: true });
    }
    // libera (ou bloqueia de novo) o Pix de uma pessoa depois do prazo de pagamento
    if (p === '/api/admin/liberar' && m === 'POST') {
      await env.DB.prepare('UPDATE participantes SET pix_liberado=? WHERE id=?').bind(b.liberar ? 1 : 0, String(b.id || '')).run();
      return json({ ok: true });
    }
    if (p === '/api/admin/telefone' && m === 'POST') {
      const id = String(b.id || ''), tel = limpaTel(b.telefone);
      if (tel && !telOk(tel)) return erro(`Telefone inválido. Use DDD + número, por exemplo ${evento(env).ddd} 99999-9999.`);
      if (tel) {
        const ja = await env.DB.prepare('SELECT nome FROM participantes WHERE telefone=? AND id<>?').bind(tel, id).first();
        if (ja) return erro('Esse WhatsApp já está no cadastro de ' + ja.nome + '.');
      }
      await env.DB.prepare('UPDATE participantes SET telefone=? WHERE id=?').bind(tel || null, id).run();
      return json({ ok: true });
    }
    if (p === '/api/admin/setor' && m === 'POST') {
      const st = setorDe(env, b.setor);
      if (st === undefined) return erro('Escolha um setor da lista.');
      await env.DB.prepare('UPDATE participantes SET setor=? WHERE id=?').bind(st, String(b.id || '')).run();
      return json({ ok: true });
    }
    // bolão feito na lotérica: avisa todo mundo para retirar o recibo
    if (p === '/api/admin/registrado' && m === 'POST') {
      if (b.feito && est.fase !== 'pagamento') return erro('Primeiro feche as cotas e escolha os jogos na aba Jogos.');
      await salvarCfg(env, 'site', { ...(await lerSite(env)), registradoEm: b.feito ? agora() : null });
      return json({ ok: true });
    }
    // entrega do recibo, pessoa por pessoa
    if (p === '/api/admin/entrega' && m === 'POST') {
      const id = String(b.id || '');
      if (b.entregue) {
        const x = await env.DB.prepare('SELECT pago FROM participantes WHERE id=?').bind(id).first();
        if (!x) return erro('Participante não encontrado.', 404);
        if (!x.pago) return erro('Só dá para entregar o recibo de quem está como pago.');
      }
      await env.DB.prepare('UPDATE participantes SET entregue_em=? WHERE id=?').bind(b.entregue ? agora() : null, id).run();
      return json({ ok: true });
    }
    // números de um jogo por vez; a lista tem uma posição por jogo do bolão (null = ainda não preenchido)
    if (p === '/api/admin/jogo' && m === 'POST') {
      if (est.fase !== 'pagamento' || !est.plano) return erro('Escolha os jogos na aba Jogos antes de registrar os números.');
      const i = intEntre(b.i, 0, est.plano.jogos - 1);
      if (i === null) return erro('Jogo inválido.');
      const site = await lerSite(env);
      const jogos = Array.from({ length: est.plano.jogos }, (_, k) => (site.jogos && site.jogos[k]) || null);
      if (Array.isArray(b.dezenas) && b.dezenas.length) {
        const dz = lerDezenas(b.dezenas.join(' '), est.plano.dezenas);
        if (!dz) return erro(`O jogo ${i + 1} precisa de ${est.plano.dezenas} dezenas diferentes, de 01 a 60.`);
        jogos[i] = dz;
      } else jogos[i] = null;
      await salvarCfg(env, 'site', { ...site, jogos: jogos.some(Boolean) ? jogos : null });
      return json({ ok: true });
    }
    if (p === '/api/admin/sorteio' && m === 'POST') {
      const site = await lerSite(env);
      if (!String(b.dezenas || '').trim()) { await salvarCfg(env, 'site', { ...site, sorteio: null }); return json({ ok: true }); }
      const dz = lerDezenas(b.dezenas, 6);
      if (!dz) return erro('O resultado tem 6 dezenas diferentes, de 01 a 60.');
      const pr = b.premio === null || b.premio === '' || b.premio === undefined ? 0 : Number(b.premio);
      if (!(pr >= 0 && pr <= 2e9)) return erro('Valor do prêmio inválido.');
      await salvarCfg(env, 'site', { ...site, sorteio: { dezenas: dz, premio: Math.round(pr * 100) / 100, em: agora() } });
      return json({ ok: true });
    }
    if (p.startsWith('/api/admin/asaas/') && m === 'POST') {
      if (!asaasAtivo(env)) return erro('Cadastre primeiro o secret ASAAS_API_KEY no painel da Cloudflare.');
      try {
        if (p === '/api/admin/asaas/conectar') {
          const email = String(b.email || '').trim().slice(0, 120);
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return erro('Coloque o e-mail em que o Asaas avisa se a notificação falhar.');
          const ks = await asaas(env, 'GET', '/pix/addressKeys?status=ACTIVE&limit=10');
          const key = ks.data?.[0]?.key;
          if (!key) return erro('Sua conta Asaas não tem chave Pix ativa. Crie uma chave no Asaas (Pix > Minhas chaves) e tente de novo.');
          const alvo = (env.SITE_URL || url.origin) + '/api/asaas/webhook';
          const token = tokenWebhook();
          const eventos = ['PAYMENT_RECEIVED', 'PAYMENT_CONFIRMED', 'PAYMENT_REFUNDED', 'PAYMENT_PARTIALLY_REFUNDED', 'PAYMENT_REFUND_IN_PROGRESS', 'PAYMENT_REFUND_DENIED', 'PAYMENT_DELETED'];
          const ja = ((await asaas(env, 'GET', '/webhooks?limit=100')).data || []).find((w) => w.url === alvo);
          const base = { name: semAcentoSimples(evento(env).titulo), url: alvo, enabled: true, interrupted: false, authToken: token, sendType: 'SEQUENTIALLY', events: eventos };
          const w = ja ? await asaas(env, 'PUT', '/webhooks/' + encodeURIComponent(ja.id), base) : await asaas(env, 'POST', '/webhooks', { ...base, email, apiVersion: 3 });
          await salvarCfg(env, 'asaas', { addressKey: key, webhookToken: token, webhookId: w.id || ja?.id || null, em: agora() });
          return json({ ok: true });
        }
        if (p === '/api/admin/asaas/conferir') {
          const { results: cobs } = await env.DB.prepare('SELECT * FROM cobrancas').all();
          const { results: pags } = await env.DB.prepare('SELECT payment_id,status,estornado_centavos,pedido_centavos FROM pagamentos').all();
          const porQr = new Map(cobs.map((c) => [c.qr_id, c])), visto = new Map(pags.map((g) => [g.payment_id, g.pedido_centavos ? 'pedido' : g.status + '/' + g.estornado_centavos]));
          let novos = 0;
          for (let off = 0; off < 500; off += 100) {
            const r = await asaas(env, 'GET', '/payments?billingType=PIX&limit=100&offset=' + off);
            for (const pay of r.data || []) {
              const cob = porQr.get(String(pay.pixQrCodeId || ''));
              const rs = resumoPagamento(pay);
              if (!cob || visto.get(String(pay.id)) === rs.status + '/' + rs.estornado) continue;
              if (await registrarPagamento(env, pay, cob)) novos++;
            }
            if (!r.hasMore) break;
          }
          return json({ ok: true, novos });
        }
      } catch (e) {
        console.error('asaas', e.message);
        return erro(e.status === 401 ? 'O Asaas recusou a chave de API (ASAAS_API_KEY). Confira se é a chave de produção.' : e.message, 502);
      }
    }
    // Devolve pelo Asaas o que a pessoa pagou a mais (por exemplo, R$ 1 por cota quando o valor da cota cai depois do pagamento).
    // Só devolve a diferença entre o recebido e o devido, então nunca deixa a pessoa devendo.
    if (p === '/api/admin/devolver' && m === 'POST') {
      if (!asaasAtivo(env)) return erro('A devolução pelo painel só funciona com o Asaas ligado.');
      const part = await env.DB.prepare('SELECT id,nome,cotas,pago,pago_via FROM participantes WHERE id=?').bind(String(b.id || '')).first();
      if (!part || !part.pago || part.pago_via !== 'asaas' || est.fase !== 'pagamento') return erro('Só dá para devolver a quem pagou pelo Asaas.');
      const devido = acertoCent(part.cotas, est, await lerSite(env)); // com valor de acerto definido, devolve o que passou dele
      const { results: pags } = await env.DB.prepare("SELECT * FROM pagamentos WHERE participante_id=? AND status IN ('RECEIVED','CONFIRMED') ORDER BY em DESC").bind(part.id).all();
      const sobra = pags.reduce((t, g) => t + Math.max(g.valor_centavos - g.estornado_centavos, 0), 0) - devido;
      if (sobra <= 0) return erro('Essa pessoa não pagou nada a mais: não há o que devolver.');
      if (Math.round(Number(b.centavos)) !== sobra) return erro('O valor a devolver mudou. Atualize a página e confira antes de tentar de novo.');
      const g = pags.find((x) => x.valor_centavos - x.estornado_centavos >= sobra);
      if (!g) return erro('A diferença está espalhada em mais de um pagamento. Faça essa devolução direto no Asaas.');
      // reserva antes de chamar o Asaas: dois cliques ao mesmo tempo não viram duas devoluções
      const total = g.estornado_centavos + sobra;
      const res = await env.DB.prepare('UPDATE pagamentos SET estornado_centavos=?, pedido_centavos=? WHERE payment_id=? AND estornado_centavos=? AND pedido_centavos=?').bind(total, total, g.payment_id, g.estornado_centavos, g.pedido_centavos).run();
      if (!res.meta.changes) return erro('Já existe uma devolução em andamento para esse pagamento. Atualize a página.');
      let resp;
      try {
        resp = await asaas(env, 'POST', '/payments/' + encodeURIComponent(g.payment_id) + '/refund', { value: sobra / 100, description: 'Ajuste do valor da cota' });
      } catch (e) {
        console.error('devolver', e.message);
        if (e.status >= 400 && e.status < 500) { // o Asaas recusou: nada foi devolvido, desfaz a reserva
          await env.DB.prepare('UPDATE pagamentos SET estornado_centavos=?, pedido_centavos=? WHERE payment_id=? AND pedido_centavos=?').bind(g.estornado_centavos, g.pedido_centavos, g.payment_id, total).run();
          return erro(e.status === 401 ? 'O Asaas recusou a chave de API (ASAAS_API_KEY).' : 'O Asaas recusou a devolução. ' + e.message + '.', 502);
        }
        return erro('Não consegui confirmar a devolução com o Asaas. Confira no Asaas se ela foi feita antes de tentar de novo.', 502);
      }
      // grava o que o Asaas respondeu (se a resposta já trouxer a lista de estornos, ela passa a valer no lugar da reserva)
      const ult = Array.isArray(resp?.refunds) ? resp.refunds[resp.refunds.length - 1] : null;
      if (String(resp?.id || '') === g.payment_id && Number(resp.value) > 0) await registrarPagamento(env, { ...resp, pixQrCodeId: resp.pixQrCodeId || g.qr_id }).catch((e) => console.error('devolver/registrar', e.message));
      else await recalcular(env, part.id);
      return json({ ok: true, centavos: sobra, situacao: ult ? String(ult.status || '') : null });
    }
    if (p === '/api/admin/plano' && m === 'POST') {
      const d = intEntre(b.dezenas, 6, 15), q = intEntre(b.jogos, 1, 10);
      if (!d || !q) return erro('Plano inválido: um bolão tem de 1 a 10 jogos de 6 a 15 dezenas.');
      const { t } = await totalCotas(env);
      if (t < 2) return erro('O bolão precisa de pelo menos 2 cotas.');
      const custo = q * preco(env, d);
      // com valor fixo, todo mundo paga o mesmo e os jogos precisam caber no que as cotas arrecadam; sem ele, a cota é o custo dividido
      const fixa = Number((await lerSite(env)).cotaFixa) > 0 ? Number((await lerSite(env)).cotaFixa) : null;
      if (fixa && custo > fixa * t + 0.001) return erro(`Com a cota fixa de R$ ${fixa.toFixed(2).replace('.', ',')}, ${t} cotas arrecadam R$ ${(fixa * t).toFixed(2).replace('.', ',')}: não cobre esses jogos (R$ ${custo.toFixed(2).replace('.', ',')}).`);
      const vc = fixa || Math.ceil((custo * 100) / t - 1e-9) / 100;
      if (vc < 7) return erro('A Caixa exige no mínimo R$ 7 por cota.');
      const novo = { fase: 'pagamento', plano: { dezenas: d, jogos: q, custo, chance: Math.round(50063860 / (q * comb(d, 6))) }, valorCota: vc, cotas: t, em: agora() };
      await salvarEstado(env, novo);
      const site = await lerSite(env);
      if (site.jogos && (site.jogos.length !== q || site.jogos.some((x) => x && x.length !== d))) await salvarCfg(env, 'site', { ...site, jogos: null });
      for (const o of (await env.DB.prepare('SELECT id FROM participantes WHERE organizador=1').all()).results) await ajustarNumeros(env, o.id, novo);
      return json({ ok: true });
    }
    if (p === '/api/admin/reabrir' && m === 'POST') {
      await salvarEstado(env, { ...est, fase: 'inscricoes' });
      return json({ ok: true });
    }
    if (p === '/api/admin/pago' && m === 'POST') {
      // ao marcar à mão, anota quanto a pessoa pagou (o painel pergunta; sem resposta, vale o valor da cota de hoje)
      const quem = await env.DB.prepare('SELECT cotas FROM participantes WHERE id=?').bind(String(b.id || '')).first();
      const informado = Number.isFinite(Number(b.centavos)) && b.centavos !== null && b.centavos !== '' && Number(b.centavos) >= 0 && Number(b.centavos) <= 100_000_000 ? Math.round(Number(b.centavos)) : null;
      const jaAsaas = b.pago && quem ? await recebidoAsaas(env, String(b.id || '')) : 0;
      const anotado = b.pago && quem ? Math.max((informado ?? Math.round(valorDe(quem.cotas, est) * 100)) - jaAsaas, 0) : null; // parte paga por fora
      await env.DB.prepare('UPDATE participantes SET pago=?, pago_em=?, pago_via=?, pago_centavos=? WHERE id=?').bind(b.pago ? 1 : 0, b.pago ? agora() : null, b.pago ? 'manual' : null, anotado, String(b.id || '')).run();
      await ajustarNumeros(env, String(b.id || ''), est);
      return json({ ok: true });
    }
    if (p === '/api/admin/cotas' && m === 'POST') {
      const c = intEntre(b.cotas, 1, MAX_COTAS);
      if (!c) return erro('Número de cotas inválido.');
      const { t } = await totalCotas(env, String(b.id || ''));
      if (t + c > MAX_COTAS) return erro(`Passaria de ${MAX_COTAS} cotas.`);
      await env.DB.prepare('UPDATE participantes SET cotas=?, atualizado_em=? WHERE id=?').bind(c, agora(), String(b.id || '')).run();
      await ajustarNumeros(env, String(b.id || ''), est);
      return json({ ok: true });
    }
    if (p === '/api/admin/incluir' && m === 'POST') {
      const [novo, e] = await novaInscricao(env, { nome: b.nome, telefone: b.telefone, cotas: b.cotas, setor: b.setor, manual: true });
      return e ? erro(e) : json({ ok: true, token: novo.token });
    }
    if (p === '/api/admin/remover' && m === 'POST') {
      const id = String(b.id || '');
      const { results: qrs } = await env.DB.prepare('SELECT qr_id FROM cobrancas WHERE participante_id=? AND ativo=1').bind(id).all();
      await env.DB.batch([
        env.DB.prepare('DELETE FROM comprovantes WHERE participante_id=?').bind(id),
        env.DB.prepare('UPDATE cobrancas SET ativo=0 WHERE participante_id=?').bind(id),
        env.DB.prepare('DELETE FROM numeros WHERE participante_id=?').bind(id),
        env.DB.prepare('UPDATE participantes SET indicado_por=NULL WHERE indicado_por=?').bind(id),
        env.DB.prepare('DELETE FROM participantes WHERE id=?').bind(id),
      ]);
      if (asaasAtivo(env)) for (const q of qrs.slice(0, 5)) await apagarQr(env, q.qr_id); // o QR de quem saiu deixa de aceitar pagamento
      return json({ ok: true });
    }
    const mc = p.match(/^\/api\/admin\/comprovante\/([a-f0-9]{16})$/);
    if (mc && m === 'GET') {
      const r = await env.DB.prepare('SELECT tipo,dados FROM comprovantes WHERE participante_id=?').bind(mc[1]).first();
      if (!r) return erro('Sem comprovante.', 404);
      return new Response(bytes(r.dados), { headers: { 'content-type': r.tipo, 'cache-control': 'no-store', 'content-disposition': 'inline', ...SEC } });
    }
  }
  return erro('Não encontrado.', 404);
}

// Service worker mínimo: deixa o app instalável e mostra um aviso quando não há internet. Não guarda nada em cache.
const SW = `self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){
 if(e.request.mode!=='navigate')return;
 e.respondWith(fetch(e.request).catch(function(){return new Response('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sem internet</title><body style="font-family:system-ui,sans-serif;padding:32px 20px;background:#006e37;color:#fff"><h1>Sem internet</h1><p>O bolão precisa de conexão. Tente de novo quando a internet voltar.</p><p><a href="" style="color:#ffd84a;font-weight:700">Tentar de novo</a></p></body></html>',{headers:{'content-type':'text/html; charset=utf-8'}})}));
});`;

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    try {
      if (url.pathname.startsWith('/api/')) return await api(req, env, url, ctx);
      if (req.method !== 'GET') return erro('Método não permitido.', 405);
      if (url.pathname === '/' || /^\/p\/[a-f0-9]{32}$/.test(url.pathname) || /^\/c\/[a-f0-9]{16}$/.test(url.pathname)) return html(paginaPublica(env.SITE_URL || url.origin, evento(env)));
      if (url.pathname === '/admin') return html(paginaAdmin(evento(env)));
      if (url.pathname === '/cartaz') return html(paginaCartaz(env.SITE_URL || url.origin, evento(env)));
      if (url.pathname === '/qr.svg') {
        const d = (url.searchParams.get('d') || '').slice(0, 600);
        if (!d) return new Response('', { status: 400 });
        const q = qrcode(0, 'M'); q.addData(d); q.make();
        return new Response(q.createSvgTag({ cellSize: 8, margin: 2, scalable: true }), { headers: { 'content-type': 'image/svg+xml', 'cache-control': 'public, max-age=86400', ...SEC } });
      }
      // app instalável (PWA)
      if (url.pathname === '/manifest.webmanifest') {
        const t = url.searchParams.get('t') || '';
        const inicio = /^[a-f0-9]{32}$/.test(t) ? '/p/' + t : '/'; // o app instalado abre direto no link pessoal
        return new Response(JSON.stringify({
          id: '/', name: evento(env).titulo, short_name: 'Bolão', description: evento(env).titulo,
          start_url: inicio, scope: '/', display: 'standalone', lang: 'pt-BR', background_color: '#006e37', theme_color: '#006e37',
          icons: [
            { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        }), { headers: { 'content-type': 'application/manifest+json; charset=utf-8', 'cache-control': 'no-store', ...SEC } });
      }
      if (url.pathname === '/sw.js') return new Response(SW, { headers: { 'content-type': 'application/javascript; charset=utf-8', 'cache-control': 'no-cache', ...SEC } });
      const ico = { '/icon-192.png': ICONES.p192, '/icon-512.png': ICONES.p512, '/apple-touch-icon.png': ICONES.p180, '/favicon.ico': ICONES.p192 }[url.pathname];
      // imagem que aparece na prévia do link (WhatsApp e outros)
      if (url.pathname === '/og.jpg') return new Response(Uint8Array.from(atob(ICONES.og), (c) => c.charCodeAt(0)), { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=86400', ...SEC } });
      if (ico) return new Response(Uint8Array.from(atob(ico), (c) => c.charCodeAt(0)), { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=604800', ...SEC } });
      return new Response('Página não encontrada', { status: 404 });
    } catch (e) {
      console.error(e);
      return erro('Erro no servidor. Tente de novo.', 500);
    }
  },
};
