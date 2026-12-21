// Asaas simulado para teste local
import http from 'node:http';
const st = { qrs: {}, pays: {}, hooks: [], n: 0, log: [], cfg: {}, estornos: [] };
// cobrança como o Asaas devolve; com cfg.ocultaEstornos a lista "refunds" não aparece (para testar o pior caso)
const ver = (y) => { if (!st.cfg.ocultaEstornos) return y; const { refunds, ...r } = y; return r; };
const send = (res, s, d) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(JSON.stringify(d)); };
const body = (req) => new Promise((r) => { let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => { try { r(b ? JSON.parse(b) : {}); } catch { r({}); } }); });
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'); const p = u.pathname, m = req.method; const b = await body(req);
  if (p.startsWith('/_')) {
    if (p === '/_state') return send(res, 200, st);
    if (p === '/_cfg') { Object.assign(st.cfg, b); return send(res, 200, st.cfg); }
    if (p === '/_pay') {
      const q = st.qrs[b.qrId]; const id = 'pay_' + (++st.n);
      st.pays[id] = { object: 'payment', id, value: b.value ?? q.value, status: 'RECEIVED', billingType: 'PIX', netValue: Math.round(((b.value ?? q.value) - 1.99) * 100) / 100, pixQrCodeId: b.qrId, deleted: false, transactionReceiptUrl: b.semRecibo ? null : 'https://www.asaas.com/comprovantes/' + id };
      let hook = null;
      if (b.notify) hook = await notify('PAYMENT_RECEIVED', id, b.token, b.semQr);
      return send(res, 200, { id, hook });
    }
    if (p === '/_recibo') { st.pays[b.payId].transactionReceiptUrl = b.url; return send(res, 200, {}); }
    if (p === '/_refund') { st.pays[b.payId].status = 'REFUNDED'; return send(res, 200, { hook: await notify('PAYMENT_REFUNDED', b.payId) }); }
    // Estorno com a lista "refunds" (parcial ou integral). O Asaas não documenta o status da cobrança depois de um estorno parcial,
    // então o teste escolhe: payStatus (status da cobrança), status (do estorno), event, reduzValor (cobrança passa a mostrar o valor já reduzido).
    if (p === '/_estorno') {
      const y = st.pays[b.payId];
      (y.refunds ||= []).push({ dateCreated: '2030-01-01 10:00:00', status: b.status || 'DONE', value: b.value, description: null, transactionReceiptUrl: null });
      if (b.payStatus) y.status = b.payStatus;
      if (b.reduzValor) y.value = Math.round((y.value - b.value) * 100) / 100;
      return send(res, 200, { hook: b.notify === false ? null : await notify(b.event || 'PAYMENT_PARTIALLY_REFUNDED', b.payId) });
    }
    if (p === '/_estorno/status') { const y = st.pays[b.payId]; y.refunds[b.i].status = b.status; if (b.payStatus) y.status = b.payStatus; return send(res, 200, { hook: await notify(b.event || 'PAYMENT_REFUND_DENIED', b.payId) }); }
    if (p === '/_notify') return send(res, 200, { hook: await notify(b.event, b.payId, b.token) });
  }
  st.log.push(m + ' ' + req.url);
  if (req.headers.access_token !== 'test-key') return send(res, 401, { errors: [{ code: 'invalid_access_token', description: 'chave invalida' }] });
  if (!req.headers['user-agent']) return send(res, 400, { errors: [{ description: 'sem user-agent' }] });
  if (p === '/pix/addressKeys' && m === 'GET') return send(res, 200, { data: [{ id: 'k1', key: 'mock-evp-key', type: 'EVP', status: 'ACTIVE' }] });
  if (p === '/pix/qrCodes/static' && m === 'POST') {
    if (st.cfg.travar) return; // Asaas fora do ar: nunca responde
    if (b.addressKey !== 'mock-evp-key' || !(b.value > 0)) return send(res, 400, { errors: [{ description: 'qr invalido' }] });
    const id = 'QR' + (++st.n); st.qrs[id] = { ...b, id, deleted: false };
    return send(res, 200, { id, encodedImage: 'BASE64', payload: '00020126MOCK' + id + 'V' + b.value.toFixed(2) + '6304ABCD', allowsMultiplePayments: b.allowsMultiplePayments });
  }
  let x;
  if ((x = p.match(/^\/pix\/qrCodes\/static\/(\w+)$/)) && m === 'DELETE') { if (!st.qrs[x[1]]) return send(res, 404, {}); st.qrs[x[1]].deleted = true; return send(res, 200, { id: x[1], deleted: true }); }
  if (p === '/webhooks' && m === 'GET') return send(res, 200, { object: 'list', hasMore: false, data: st.hooks.map(({ authToken, ...w }) => ({ ...w, hasAuthToken: true })) });
  if (p === '/webhooks' && m === 'POST') {
    for (const k of ['name', 'url', 'email', 'interrupted', 'enabled', 'events', 'sendType']) if (b[k] === undefined) return send(res, 400, { errors: [{ description: 'falta ' + k }] });
    if (!b.authToken || b.authToken.length < 32) return send(res, 400, { errors: [{ description: 'authToken curto' }] });
    const w = { ...b, id: 'wh_' + (++st.n) }; st.hooks.push(w); return send(res, 200, { id: w.id, url: w.url });
  }
  if ((x = p.match(/^\/webhooks\/(\w+)$/)) && m === 'PUT') { const w = st.hooks.find((h) => h.id === x[1]); if (!w) return send(res, 404, {}); Object.assign(w, b); return send(res, 200, { id: w.id }); }
  // estorno pedido pela API (botão "Devolver" do painel). cfg: estornoErro (responde esse status sem estornar), estornoFalhaDepois (estorna e responde 500), estornoStatus (status do estorno criado)
  if ((x = p.match(/^\/payments\/([\w-]+)\/refund$/)) && m === 'POST') {
    const y = st.pays[x[1]]; if (!y) return send(res, 404, { errors: [{ description: 'nao achei' }] });
    const reg = { payId: x[1], value: b.value, feito: false }; st.estornos.push(reg);
    if (st.cfg.estornoErro) { const c = st.cfg.estornoErro; st.cfg.estornoErro = 0; return send(res, c, { errors: [{ description: 'Saldo insuficiente para realizar o estorno' }] }); }
    const ja = (y.refunds || []).filter((r) => r.status !== 'CANCELLED').reduce((t, r) => t + r.value, 0);
    if (!(b.value > 0) || ja + b.value > y.value + 0.001) return send(res, 400, { errors: [{ description: 'Valor do estorno maior que o disponivel' }] });
    (y.refunds ||= []).push({ dateCreated: '2030-01-01 10:00:00', status: st.cfg.estornoStatus || 'DONE', value: b.value, description: b.description || null, transactionReceiptUrl: null });
    reg.feito = true;
    if (st.cfg.estornoFalhaDepois) { st.cfg.estornoFalhaDepois = false; return send(res, 500, { errors: [{ description: 'erro interno' }] }); }
    return send(res, 200, ver(y));
  }
  if ((x = p.match(/^\/payments\/([\w-]+)$/)) && m === 'GET') return st.pays[x[1]] ? send(res, 200, ver(st.pays[x[1]])) : send(res, 404, { errors: [{ description: 'nao achei' }] });
  if (p === '/payments' && m === 'GET') {
    const q = u.searchParams.get('pixQrCodeId');
    return send(res, 200, { object: 'list', hasMore: false, data: Object.values(st.pays).filter((y) => !q || y.pixQrCodeId === q).map(ver) });
  }
  send(res, 404, { errors: [{ description: 'rota desconhecida ' + p }] });
}).listen(9911, '127.0.0.1');
async function notify(event, payId, token, semQr) {
  const w = st.hooks[0]; if (!w) return 'sem webhook';
  const pay = { ...ver(st.pays[payId] || { id: payId }) }; if (semQr) delete pay.pixQrCodeId;
  const r = await fetch('http://127.0.0.1:8787/api/asaas/webhook', { method: 'POST', headers: { 'content-type': 'application/json', 'asaas-access-token': token ?? w.authToken }, body: JSON.stringify({ id: 'evt_' + Date.now(), event, payment: pay }) });
  return r.status;
}
