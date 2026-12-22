// Páginas HTML. O JavaScript do navegador abaixo não usa crases nem "${" para não conflitar com os templates.

const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CFG0 = { titulo: 'Bolão da Mega-Sena', sorteioEm: null, sorteioTxt: '', apostasTxt: '', premio: null, premioTxt: '', premioNota: '', notaRodape: '', precoAposta: 6, ddd: '11', setorRotulo: 'Setor na empresa', setorFora: 'Não sou da empresa' };
const comCfg = (cfg) => ({ ...CFG0, ...(cfg || {}) });
const cfgJs = (c) => 'var CFG=' + JSON.stringify(c).replace(/</g, '\\u003c') + ';';
const reais = (v) => 'R$ ' + (Number.isInteger(Number(v)) ? String(v) : Number(v).toFixed(2).replace('.', ','));
const premioFrase = (c) => (c.premioTxt ? `Prêmio estimado pela Caixa: ${h(c.premioTxt)}${c.premioNota ? ', ' + h(c.premioNota) : ''}.` : '');
// linha de rodapé do "Combinado": dados do sorteio vindos da configuração
const notaEvento = (c) => [c.sorteioTxt ? `Sorteio em ${h(c.sorteioTxt)}.` : '', c.apostasTxt ? `Apostas até ${h(c.apostasTxt)}.` : '', premioFrase(c), h(c.notaRodape), `Aposta simples: ${reais(c.precoAposta)}.`].filter(Boolean).join(' ');

const HEAD = (titulo, previa = '') => `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${h(titulo)}</title>
<meta name="robots" content="noindex">
${previa}<meta name="theme-color" content="#006e37">
<link rel="manifest" href="/manifest.webmanifest" id="manif">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="icon" href="/icon-192.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Bolão">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Figtree:wght@400;600;700&display=swap" rel="stylesheet">
<style>
/* Verde de dinheiro e ouro: cabeçalho em degradê verde, ouro para prêmio, progresso e destaques, cartões claros sobre fundo verde bem claro */
:root{color-scheme:light dark;
--bg:light-dark(#ecf8f0,#06130c);--card:light-dark(#ffffff,#0e2017);--soft:light-dark(#ecf8f0,#091a11);
--ink:light-dark(#0b2416,#e9f7ef);--mute:light-dark(#47604f,#9cb8a8);--line:light-dark(#cbe6d5,#1f3b2b);
--brand:#00873f;--brandDeep:#006b34;--brandInk:light-dark(#00873f,#3ee08a);--gold:#ffc20e;
--verde:linear-gradient(120deg,#006b34 0%,#00873f 55%,#00a651 100%);--ouro:linear-gradient(135deg,#ffe066,#ffc20e 55%,#f0a500);
--okBg:light-dark(#d2f7e0,#0e3a22);--okInk:light-dark(#007a39,#3ee08a);--pendBg:light-dark(#fff1c2,#3d2f05);--pendInk:light-dark(#7a5200,#ffd65a);--bad:light-dark(#b3261e,#ff8a80);
--display:'Bricolage Grotesque',Figtree,system-ui,sans-serif;--body:Figtree,system-ui,-apple-system,'Segoe UI',sans-serif}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 var(--body);overflow-x:clip}
h1,h2,h3{font-family:var(--display);line-height:1.1;margin:0;text-wrap:balance}
h2{font-size:24px;font-weight:800}h3{font-size:18px;font-weight:700}
p{margin:0}
.wrap{max-width:1080px;margin:0 auto;padding:0 16px}
.stack{display:flex;flex-direction:column;gap:14px}
.stack.s{gap:8px}
button,input,textarea,select{font:inherit;font-size:16px}
button,a.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;border-radius:12px;border:0;padding:0 20px;font-weight:700;cursor:pointer;background:var(--brand);color:#fff;text-decoration:none}
button:hover,a.btn:hover{filter:brightness(1.08)}
button.sec,a.btn.sec{background:var(--card);color:var(--ink);border:1px solid var(--line)}
button.gold,a.btn.gold{background:var(--ouro);color:#201600}
a.btn.wa{background:#128c4a}
button.full,a.btn.full{width:100%}
button.sm,a.btn.sm{min-height:38px;padding:0 12px;font-size:14px;border-radius:10px;font-weight:600}
button:disabled{opacity:.5;cursor:default;filter:none}
button:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible,a:focus-visible,summary:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
input,textarea,select{min-height:48px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:0 14px;width:100%}
select.sm{min-height:38px;width:auto;max-width:100%;padding:0 8px;font-size:14px;border-radius:10px;font-weight:600}
textarea{padding:12px 14px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;line-height:1.6}
label{font-weight:600;font-size:14px;display:block;margin:0 0 4px}
.pill{display:inline-block;padding:2px 10px;border-radius:99px;font-size:13px;font-weight:700;white-space:nowrap}
.ok{background:var(--okBg);color:var(--okInk)}.pend{background:var(--pendBg);color:var(--pendInk)}
.pill.org{background:var(--ouro);color:#201600}
.note{font-size:14px;color:var(--mute)}
.msg:empty{display:none}.msg.erro{color:var(--bad);font-weight:600}.msg.bom{color:var(--okInk);font-weight:600}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:20px}
.inset{background:var(--soft);border:1px solid var(--line);border-radius:14px;padding:14px}
.row{display:flex;flex-wrap:wrap;gap:10px;align-items:end}
.step{display:flex;gap:8px;align-items:center}.step input{text-align:center;width:84px;font-weight:700;font-size:18px}.step button{width:48px;padding:0;font-size:24px}
.qr{background:#fff;border-radius:14px;padding:10px;border:1px solid var(--line)}.qr svg,.qr img{width:100%;height:auto;display:block}
.code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;word-break:break-all;background:var(--soft);border:1px solid var(--line);border-radius:10px;padding:10px;max-height:76px;overflow:auto}
.scroll{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:15px}
th,td{text-align:left;padding:10px 8px;border-bottom:1px solid var(--line);vertical-align:middle}
tbody tr:last-child td{border-bottom:0}
th{font-size:13px;color:var(--mute);font-weight:600}
.num{font-variant-numeric:tabular-nums}
.bolas{display:flex;flex-wrap:wrap;gap:5px}
.bola{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--soft);border:1px solid var(--line);font-weight:700;font-size:14px;font-variant-numeric:tabular-nums}
.bola.hit{background:var(--brand);border-color:var(--brand);color:#fff}
.bola.ouro{background:var(--ouro);border:0;color:#201600;width:46px;height:46px;font-size:19px;font-family:var(--display);font-weight:800}
.jogosL{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
.jogosL li{display:flex;flex-direction:column;gap:4px}
.bolas.lin{flex-wrap:nowrap;gap:4px}.bolas.lin .bola{flex:1 1 0;min-width:0;max-width:40px;width:auto;height:auto;aspect-ratio:1;padding:0;font-size:clamp(12px,3.7vw,16px)}
.recs{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px}
.recs img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:10px;border:1px solid var(--line);display:block}
/* Abas: menu fixo embaixo no celular, barra no topo em telas largas */
.abas{position:fixed;left:0;right:0;bottom:0;z-index:20;display:flex;background:var(--card);border-top:1px solid var(--line);padding-bottom:env(safe-area-inset-bottom);box-shadow:0 -6px 18px rgba(0,60,30,.10)}
.abas button{flex:1;position:relative;flex-direction:column;gap:2px;min-height:60px;padding:8px 2px 6px;border-radius:0;background:none;color:var(--mute);font-size:12px;font-weight:700}
.abas button:hover{filter:none;color:var(--ink)}
.abas button svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.abas button[aria-current=page]{color:var(--brandInk)}
.abas button[aria-current=page]::before{content:"";position:absolute;top:0;left:22%;right:22%;height:4px;border-radius:0 0 4px 4px;background:var(--ouro)}
.abas .pt{position:absolute;top:8px;left:calc(50% + 8px);width:10px;height:10px;border-radius:50%;background:var(--gold);border:2px solid var(--card)}
main.conteudo{max-width:760px;padding-top:16px;padding-bottom:calc(104px + env(safe-area-inset-bottom))}
.aba{gap:16px}
@media(min-width:761px){
 .abas{position:sticky;top:0;bottom:auto;border-top:0;border-bottom:1px solid var(--line);box-shadow:none;justify-content:center;padding:0}
 .abas button{flex:0 0 auto;flex-direction:row;gap:8px;min-height:52px;padding:0 22px;font-size:15px}
 .abas button[aria-current=page]::before{top:auto;bottom:0;left:14px;right:14px;border-radius:4px 4px 0 0}
 .abas .pt{top:12px;left:30px}
 main.conteudo{padding-top:24px;padding-bottom:48px}
}
[hidden]{display:none!important}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
</style>
</head>`;

const COMUM_JS = `
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function brl(v){return Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
function num(v){return Number(v||0).toLocaleString('pt-BR')}
function pct(v){return Number(v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'%'}
function d2(n){return n<10?'0'+n:''+n}
function pl(n,um,varios){return n+' '+(n===1?um:varios)}
function curto(n){var p=String(n||'').split(' ').filter(Boolean);return p.length>1?p[0]+' '+p[p.length-1]:p[0]||''}
function mascaraTel(el){el.addEventListener('input',function(){var d=el.value.replace(/\\D/g,'');if(d.length>11)return;var f=d.length>2?'('+d.slice(0,2)+') '+d.slice(2):d;if(d.length>6){var c=d.length===11?7:6;f='('+d.slice(0,2)+') '+d.slice(2,c)+'-'+d.slice(c)}el.value=f})}
function comb(n,k){var r=1;for(var i=1;i<=k;i++)r=r*(n-k+i)/i;return Math.round(r)}
function desc(p){return p?(p.jogos+(p.jogos>1?' jogos':' jogo')+' de '+p.dezenas+' dezenas'):''}
function nums(l){var r=[],i=0;while(i<l.length){var j=i;while(j+1<l.length&&l[j+1]===l[j]+1)j++;if(j-i>=2)r.push(l[i]+' a '+l[j]);else for(var k=i;k<=j;k++)r.push(String(l[k]));i=j+1}return r.length>1?r.slice(0,-1).join(', ')+' e '+r[r.length-1]:r.join('')}
function lista(l){return l.length>1?l.slice(0,-1).join(', ')+' e '+l[l.length-1]:String(l[0]==null?'':l[0])}
function zap(t){var d=String(t||'').replace(/^55/,'');return d.length===11?'('+d.slice(0,2)+') '+d.slice(2,7)+'-'+d.slice(7):d.length===10?'('+d.slice(0,2)+') '+d.slice(2,6)+'-'+d.slice(6):d}
function dh(ms){var d=new Date(ms);return d2(d.getDate())+'/'+d2(d.getMonth()+1)+' às '+d2(d.getHours())+'h'+(d.getMinutes()?d2(d.getMinutes()):'')}
function falta(ms,semSeg){var s=Math.floor((ms-Date.now())/1000);if(s<=0)return '';var d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return (d>0?d+'d ':'')+d2(h)+'h '+d2(m)+'min'+(semSeg?'':' '+d2(s%60)+'s')}
function bolas(l,marc,cls){return l.map(function(n){return '<span class="bola'+(marc&&marc.indexOf(n)>=0?' hit':'')+(cls?' '+cls:'')+'">'+d2(n)+'</span>'}).join('')}
function qr(el,txt){el.innerHTML='<img alt="QR code" src="/qr.svg?d='+encodeURIComponent(txt)+'">'}
function mostra(id,sim){$(id).hidden=!sim}
function aviso(id,txt,tipo){var e=$(id);e.textContent=txt||'';e.className='note msg'+(tipo?' '+tipo:'')}
function api(path,opt){opt=opt||{};return fetch(path,opt).then(function(r){return r.json().catch(function(){return {}}).then(function(d){if(!r.ok)throw new Error(d.erro||'Erro '+r.status);return d})})}
function post(path,body,extra){return api(path,{method:'POST',headers:Object.assign({'content-type':'application/json'},extra||{}),body:JSON.stringify(body)})}
function copiar(txt,bt,rot,feito){return (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(function(){bt.textContent=feito||'Copiado!'},function(){window.prompt('Copie:',txt)}).finally(function(){setTimeout(function(){bt.textContent=rot},2500)})}
function aba(n,semRolar){
 if(ABAS.indexOf(n)<0)n=ABAS[0];
 Array.prototype.forEach.call(document.querySelectorAll('[data-aba]'),function(e){e.hidden=e.getAttribute('data-aba')!==n});
 Array.prototype.forEach.call(document.querySelectorAll('#abas [data-ir]'),function(b){if(b.getAttribute('data-ir')===n)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 if(!semRolar)window.scrollTo(0,0);
}
function ligaAbas(){
 document.addEventListener('click',function(e){var b=e.target.closest?e.target.closest('[data-ir]'):null;if(!b)return;var n=b.getAttribute('data-ir');if(location.hash!=='#'+n)history.pushState(null,'','#'+n);aba(n)});
 window.addEventListener('popstate',function(){aba(location.hash.slice(1),true)});
 aba(location.hash.slice(1),true);
}
function opSetores(lista,atual,vazio){return '<option value="">'+esc(vazio)+'</option>'+(lista||[]).map(function(x){return '<option'+(x===atual?' selected':'')+'>'+esc(x)+'</option>'}).join('')}
function reduz(file){
 if(!/^image\\//.test(file.type)||file.size<900000)return Promise.resolve(file);
 return createImageBitmap(file).then(function(b){var k=Math.min(1,1600/Math.max(b.width,b.height));var c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);return new Promise(function(r){c.toBlob(function(x){r(x||file)},'image/jpeg',0.75)})}).catch(function(){return file});
}
`;

const HERO = (c) => `
<style>
.hero{background:var(--verde);color:#fff;padding:18px 0 20px;position:relative}
.hero::before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(255,224,102,.16) 1.5px,transparent 1.6px);background-size:22px 22px;pointer-events:none}
.hero .wrap{position:relative;max-width:760px}
.eyebrow{font-size:13px;font-weight:700;color:#ffe066;letter-spacing:.02em}
.hero h1{font-size:clamp(26px,6vw,40px);font-weight:800;line-height:1.05;margin:2px 0 0}
.hero .lead{font-size:15px;color:#eafff3;margin-top:6px}.hero .lead b{color:#ffe066}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.chip{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:99px;background:rgba(0,40,20,.35);font-weight:700;font-size:14px}
.chip::before{content:"";width:9px;height:9px;border-radius:50%;background:var(--gold)}
.chip.pg::before{background:#7dffb3}
.chip.tempo{font-variant-numeric:tabular-nums}.chip.tempo::before{display:none}
.chip.prazo{background:var(--ouro);color:#201600}.chip.prazo::before{display:none}
.ticket{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:18px;overflow:hidden}
.tTop{background:var(--ouro);color:#201600;padding:10px 18px;font-weight:800;font-family:var(--display);display:flex;justify-content:space-between;gap:10px;align-items:baseline}
.tTop small{font:600 13px var(--body)}
.tMid{padding:16px 18px 6px}
.tJogos{font-family:var(--display);font-weight:800;font-size:22px;line-height:1.15}
.tCorte{border-top:2px dashed var(--line);margin:12px 0 0;position:relative}
.tCorte::before,.tCorte::after{content:"";position:absolute;top:-10px;width:18px;height:18px;border-radius:50%;background:var(--bg);border:1px solid var(--line)}
.tCorte::before{left:-28px}.tCorte::after{right:-28px}
.big{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:14px 18px 6px}
.big b{display:block;font-family:var(--display);font-size:clamp(22px,5.6vw,28px);font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums;color:var(--brandInk)}
.big small{color:var(--mute);font-size:13px}
.bar{height:10px;background:var(--soft);border-radius:9px;margin:8px 18px 14px;overflow:hidden}.bar i{display:block;height:100%;background:var(--ouro);width:0;border-radius:9px}
.fase{margin:0 18px 16px;color:var(--mute);font-size:14px}
@media(max-width:760px){.hero .lead{display:none}}
</style>
<header class="hero"><div class="wrap">
 ${c.sorteioTxt ? `<p class="eyebrow">Sorteio em ${h(c.sorteioTxt)}</p>` : ''}
 <h1>${h(c.titulo)}</h1>
 ${c.premioTxt || c.apostasTxt ? `<p class="lead">${[c.premioTxt ? `Prêmio estimado pela Caixa: <b>${h(c.premioTxt)}</b>${c.premioNota ? ', ' + h(c.premioNota) : ''}.` : '', c.apostasTxt ? `Apostas até ${h(c.apostasTxt)}.` : ''].filter(Boolean).join(' ')}</p>` : ''}
 <div class="chips"><span class="chip" id="chip">Carregando…</span><span class="chip tempo" id="conta" hidden></span><span class="chip prazo" id="prazo" hidden></span></div>
</div></header>`;

const ICO = {
  inicio: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  premio: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 6.5v11M15 9.6c0-1.3-1.3-2-3-2s-3 .7-3 2 1.300 1.900 3 2.400 3 1 3 2.400-1.300 2-3 2-3-.7-3-2"/></svg>',
  bolao: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.500 20c0-3.600 2.900-6 6.500-6s6.500 2.400 6.500 6"/><circle cx="17.500" cy="9" r="2.500"/><path d="M16.500 14.200c3 .2 5 2.200 5 5.300"/></svg>',
  mais: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  resumo: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="9" rx="1.500"/><rect x="14" y="3" width="7" height="5" rx="1.500"/><rect x="14" y="12" width="7" height="9" rx="1.500"/><rect x="3" y="16" width="7" height="5" rx="1.500"/></svg>',
  jogos: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v3a3 3 0 0 0 0 6v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a3 3 0 0 0 0-6z"/><path d="M14 5v14" stroke-dasharray="2 3"/></svg>',
  cotas: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 5v2.500M3.300 12.800c0-1.800 2-1.800 2 0 0 1-2 1.300-2 2.700h2.200M3.500 17h1.500l-1 1.300c1.300 0 1.300 2-.5 1.700"/></svg>',
  entrega: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11l3 3 8-8"/><path d="M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h10"/></svg>',
};
const botaoAba = (id, rotulo, atual, extra = '') => '<button type="button" data-ir="' + id + '"' + (atual ? ' aria-current="page"' : '') + '>' + ICO[id] + '<span>' + rotulo + '</span>' + extra + '</button>';

// Prévia do link (WhatsApp, Telegram etc.): título, descrição e imagem grande
const PREVIA = (siteUrl, c) => {
  const u = String(siteUrl).replace(/[<>"']/g, '').replace(/\/+$/, '');
  return `<meta property="og:type" content="website">
<meta property="og:site_name" content="${h(c.titulo)}">
<meta property="og:title" content="${h(c.titulo)}">
<meta property="og:description" content="${c.premioTxt ? `Prêmio estimado de ${h(c.premioTxt)}. ` : ''}Entre e escolha as suas cotas.">
<meta property="og:url" content="${u}/">
<meta property="og:image" content="${u}/og.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image">
<meta name="description" content="${c.premioTxt ? `Prêmio estimado de ${h(c.premioTxt)}. ` : ''}Entre e escolha as suas cotas.">
`;
};

export function paginaPublica(siteUrl = '', cfg) {
  const c = comCfg(cfg);
  return HEAD(c.titulo, PREVIA(siteUrl, c)) + `<body>
${HERO(c)}
<style>
.passos{list-style:none;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));padding:0;margin:4px 0 0;counter-reset:p}
.passos li{counter-increment:p;position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:0 2px;font-size:11px;line-height:1.2;font-weight:700;color:var(--mute);text-align:center}
.passos li::before{content:counter(p);display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--card);border:2px solid var(--line);font-size:14px;font-weight:800;font-family:var(--display);position:relative;z-index:1}
.passos li::after{content:"";position:absolute;top:13px;left:calc(-50% + 15px);right:calc(50% + 15px);height:4px;border-radius:2px;background:var(--line)}
.passos li:first-child::after{display:none}
.passos li.feito{color:var(--okInk)}
.passos li.feito::before{content:"\\2713";background:var(--brand);border-color:var(--brand);color:#fff}
.passos li.feito::after,.passos li.atual::after{background:var(--brand)}
.passos li.atual{color:var(--ink)}
.passos li.atual::before{background:var(--ouro);border-color:transparent;color:#201600}
@media(max-width:350px){.passos li{font-size:9.5px;padding:0}}
.valor{font-family:var(--display);font-size:44px;font-weight:800;color:var(--brandInk);line-height:1;font-variant-numeric:tabular-nums}
.pagar{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,190px);gap:18px;align-items:start}
.como{margin:0;padding-left:20px}.como li{margin:2px 0}
.espera{display:flex;gap:10px;align-items:center;font-weight:600}
.pulso{flex:none;width:12px;height:12px;border-radius:50%;background:var(--gold);animation:pulso 1.4s ease-in-out infinite}
@keyframes pulso{50%{opacity:.25;transform:scale(.7)}}
.prazoP{font-weight:700;color:var(--pendInk);background:var(--pendBg);border-radius:10px;padding:8px 12px;font-variant-numeric:tabular-nums}
.prazoP.fim{color:var(--bad)}
.pago{display:flex;gap:14px;align-items:center;background:var(--okBg);border-radius:14px;padding:16px}
.check{flex:none;width:44px;height:44px;border-radius:50%;background:var(--brand);position:relative}
.check::after{content:"";position:absolute;left:15px;top:9px;width:10px;height:19px;border:solid #fff;border-width:0 4px 4px 0;transform:rotate(45deg)}
.pago b{font-family:var(--display);font-size:20px;color:var(--okInk);display:block;line-height:1.2}
.pago.novo{animation:festa .7s ease-out}
@keyframes festa{0%{transform:scale(.94);box-shadow:0 0 0 0 rgba(255,194,14,.7)}60%{transform:scale(1.02)}100%{transform:scale(1);box-shadow:0 0 0 22px rgba(255,194,14,0)}}
.sonho{border-radius:16px;padding:16px;background:var(--verde);color:#fff}
.sonho .rot{font-size:13px;font-weight:700;color:#ffe066;letter-spacing:.03em}
.sonho .gde{font-family:var(--display);font-weight:800;font-size:clamp(26px,7.6vw,36px);line-height:1.1;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;color:#ffe066}
.sonho .note{color:#eafff3}
.fatos{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px;font-size:14px}
.fatos b{font-variant-numeric:tabular-nums;color:#ffe066}
.rico{border:2px solid var(--gold);border-radius:16px;padding:16px;background:var(--card)}
.rico .rot{font-size:13px;font-weight:700;color:var(--pendInk);letter-spacing:.03em}
.duo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.duo div{background:var(--soft);border-radius:12px;padding:10px 12px}
.duo b{display:block;font-family:var(--display);font-weight:800;font-size:clamp(16px,4.6vw,20px);line-height:1.2;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;color:var(--brandInk)}
.compras{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:2px}
.cotasN{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.cotasN span{display:inline-grid;place-items:center;min-width:40px;height:40px;padding:0 8px;border-radius:20px;background:var(--ouro);color:#201600;font-weight:800;font-family:var(--display);font-variant-numeric:tabular-nums}
.dourado{background:var(--ouro);color:#201600;border-radius:18px;padding:18px 20px}
.fecha{background:var(--ouro);color:#201600;border-radius:18px;padding:16px 18px}
.fecha .rot{font-size:13px;font-weight:800;letter-spacing:.04em}
.fecha p{font-weight:600;font-size:15px}
.fecha .jogosL .note{color:#201600;font-weight:700}.fecha .bola{background:rgba(255,255,255,.7);border-color:transparent;color:#00542a}
.relogio{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.relogio div{background:rgba(255,255,255,.55);border-radius:12px;padding:8px 4px;text-align:center}
.relogio b{display:block;font-family:var(--display);font-weight:800;font-size:clamp(28px,9vw,40px);line-height:1;font-variant-numeric:tabular-nums;color:#00542a}
.relogio span{font-size:12px;font-weight:700}
.dourado h2{font-size:22px}
.entrega{border-radius:14px;padding:14px;background:var(--pendBg);color:var(--pendInk);font-weight:600}
.entrega.feita{background:var(--okBg);color:var(--okInk)}
.list li.orgLi{border-bottom:2px solid var(--gold);padding-bottom:12px}
details summary{cursor:pointer;font-weight:600;padding:6px 0}
.list{list-style:none;padding:0;margin:0}.list li{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}
.list li:last-child{border-bottom:0}
.list .q{color:var(--mute);font-size:14px;white-space:nowrap;display:flex;gap:8px;align-items:center}
.escada{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.escada li{border:1px solid var(--line);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:2px}
.escada li.feita{background:var(--okBg);border-color:transparent}
.escada li.prox{border:2px solid var(--gold)}
.escada .topo{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.escada .topo b{font-family:var(--display);font-size:18px}
.vezes>div>b{font-size:clamp(20px,5.6vw,24px)}.vezes .note{display:block}
.rank{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
.rank li{display:flex;flex-direction:column;gap:4px}
.rank .rl{display:flex;justify-content:space-between;gap:10px;align-items:baseline}
.rank .pos{display:inline-grid;place-items:center;min-width:28px;height:28px;border-radius:14px;background:var(--ouro);color:#201600;font-weight:800;font-size:13px;margin-right:8px;font-family:var(--display)}
.rank .vl{font-weight:700;color:var(--brandInk);font-variant-numeric:tabular-nums;font-size:14px}
.meta{height:12px;background:var(--soft);border:1px solid var(--line);border-radius:9px;overflow:hidden}.meta i{display:block;height:100%;background:var(--ouro);width:0}
@media(max-width:560px){.pagar{grid-template-columns:minmax(0,1fr)}.pagar .qrBox{max-width:220px}}
@media(max-width:480px){.duo{grid-template-columns:minmax(0,1fr)}}
</style>
<nav class="abas" id="abas" aria-label="Seções do site">
 ${botaoAba('inicio', 'Início', true, '<i class="pt" id="ptInicio" hidden></i>')}${botaoAba('premio', 'Prêmio')}${botaoAba('bolao', 'Bolão')}${botaoAba('mais', 'Mais')}
</nav>
<main class="wrap conteudo">

 <div class="aba stack" data-aba="inicio">
  <section class="fecha stack s" id="contaFecha" hidden>
   <div class="rot" id="cfRot">AS INSCRIÇÕES FECHAM EM</div>
   <div class="relogio" id="cfRel" role="timer" aria-live="off"><div><b id="cfD">0</b><span>dias</span></div><div><b id="cfH">00</b><span>horas</span></div><div><b id="cfM">00</b><span>min</span></div><div><b id="cfS">00</b><span>seg</span></div></div>
   <p id="cfTxt"></p>
   <ul class="jogosL" id="cfJogos" hidden></ul>
  </section>
  <section class="card stack" id="resultado" style="border:2px solid var(--gold)" hidden>
   <h2>Resultado do sorteio</h2>
   <div class="bolas" id="resBolas"></div>
   <p id="resTxt" style="font-weight:700;font-size:18px"></p>
   <ul class="jogosL" id="resJogos"></ul>
  </section>
  <section class="dourado stack s" id="avisoReg" hidden>
   <h2>O bolão foi feito</h2>
   <p id="avisoRegTxt">Os jogos já foram registrados na lotérica. Quem pagou pega a sua cota com o organizador ou com a pessoa que passou o link.</p>
   <div class="row"><a class="btn wa" id="avisoZap" href="#" target="_blank" rel="noopener">Combinar pelo WhatsApp</a></div>
  </section>
  <section class="card stack" aria-live="polite">
   <p class="note" id="boxCarrega">Carregando…</p>

   <details id="boxEntrar" class="inset" hidden>
    <summary style="padding:0">Já está no bolão? Entrar com o WhatsApp</summary>
    <div class="stack s" style="padding-top:10px">
     <p class="note">Digite o WhatsApp que você usou na inscrição. Não precisa do link.</p>
     <form id="fEntrar" class="row"><div style="flex:1;min-width:170px"><input id="entTel" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="(${h(c.ddd)}) 99999-9999" aria-label="Seu WhatsApp com DDD" required></div><button type="submit" class="sec" id="bEntrar">Entrar</button></form>
     <p class="note msg" id="msgEntrar" role="status"></p>
     <p class="note" id="perdeu" hidden>Não deu certo? Chame o organizador no WhatsApp: <a id="perdeuZap" href="#" target="_blank" rel="noopener" style="color:var(--brandInk);font-weight:700;white-space:nowrap"></a></p>
    </div>
   </details>

   <form id="boxInscricao" class="stack" hidden>
    <div><h2>Quero participar</h2><p class="note" style="margin-top:4px" id="notaValor">Você não paga agora. O valor sai quando o organizador fechar as cotas e escolher os jogos.</p></div>
    <p id="convBanner" class="inset" style="font-weight:600;border-color:var(--gold)" hidden></p>
    <p id="teaser" class="inset" style="font-weight:600" hidden></p>
    <div><label for="nome">Nome</label><input id="nome" autocomplete="name" maxlength="60" required></div>
    <div><label for="tel">WhatsApp com DDD</label><input id="tel" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="(${h(c.ddd)}) 99999-9999" required></div>
    <div><label for="setor">${h(c.setorRotulo)} (opcional)</label><select id="setor"><option value="">${h(c.setorFora)}</option></select></div>
    <input id="site" name="site" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
    <div><label for="cotas">Quantas cotas</label>
     <div class="step"><button type="button" class="sec" id="menos" aria-label="Menos uma cota">−</button><input id="cotas" type="number" min="1" max="100" value="1" inputmode="numeric"><button type="button" class="sec" id="mais" aria-label="Mais uma cota">+</button></div>
     <p id="maxForm" style="margin-top:8px;font-weight:700" hidden></p>
     <p class="note" style="margin-top:4px">Quanto mais cotas, maior a sua parte do prêmio.</p></div>
    <button type="submit" id="bIns" class="full">Entrar no bolão</button>
    <p class="note msg" id="msgIns" role="status"></p>
   </form>

   <div id="boxFechado" class="stack" hidden>
    <h2>Inscrições encerradas</h2>
    <p>As cotas foram fechadas e o pagamento está aberto para quem já se inscreveu.</p>
    <p class="note">Já está no bolão? Entre com o seu WhatsApp logo acima. Para entrar no lugar de alguém, fale com o organizador.</p>
    <a class="btn wa full" id="waOrg" href="#" target="_blank" rel="noopener">Falar com o organizador no WhatsApp</a>
   </div>
   <div id="boxEu" class="stack" hidden>
    <h2 id="euNome">Sua participação</h2>
    <ol class="passos" aria-label="Etapas"><li id="p1" class="feito">Inscrição</li><li id="p2">Pagamento</li><li id="p3">Números</li><li id="p4">Bolão feito</li><li id="p5">Sua cota</li></ol>
    <p id="euInfo"></p>
    <div id="blocoNums" class="stack s" hidden><b id="numsTit">Suas cotas</b><div class="cotasN" id="numsLista"></div></div>

    <div id="blocoEntrega" class="entrega stack s" hidden>
     <b id="entTit" style="font-family:var(--display);font-size:20px">O bolão foi feito</b>
     <span id="entTxt"></span>
     <div class="recs" id="entFotos"></div>
     <div class="row"><a class="btn wa sm" id="entZap" href="#" target="_blank" rel="noopener">Combinar a retirada no WhatsApp</a></div>
    </div>

    <div id="pgFechado" class="entrega stack s" hidden>
     <span id="pgFechadoTxt"></span>
     <div class="row"><a class="btn wa sm" id="pgFechadoZap" href="#" target="_blank" rel="noopener">Falar com o organizador</a></div>
    </div>

    <div id="blocoCotas" class="inset stack s" hidden>
     <label for="euCotas" style="margin:0">Suas cotas</label>
     <div class="row">
      <div class="step"><button type="button" class="sec" id="euMenos" aria-label="Menos uma cota">−</button><input id="euCotas" type="number" min="1" max="100" inputmode="numeric"><button type="button" class="sec" id="euMais" aria-label="Mais uma cota">+</button></div>
      <button type="button" id="bCotas" disabled>Salvar cotas</button>
     </div>
     <p id="maxEu" style="font-weight:700" hidden></p>
     <p class="note msg" id="msgEu" role="status"></p>
    </div>

    <div id="blocoPagar" class="stack" hidden>
     <div><div class="note">Seu valor</div><div class="valor" id="euValor">–</div><div class="note" id="euDet"></div></div>
     <p class="prazoP" id="pagarAte" hidden></p>
     <p class="note msg erro" id="pixErro" role="alert"></p>
     <div class="pagar" id="pixArea">
      <div class="stack">
       <button type="button" id="bCopiar" class="full">Copiar código Pix</button>
       <ol class="como note"><li>Copie o código.</li><li>No app do seu banco, entre em Pix e escolha <b>Pix copia e cola</b>.</li><li>Cole, confira o valor e pague.</li></ol>
       <div class="code" id="pixCode" aria-label="Código Pix copia e cola"></div>
      </div>
      <div class="qrBox stack s"><div class="qr" id="pixQr" aria-label="QR code Pix"></div><p class="note">Ou aponte a câmera do app do banco de outro aparelho.</p></div>
     </div>
     <div class="inset espera" id="esperaBox"><span class="pulso" id="pulso"></span><span id="euStatus">Aguardando o pagamento.</span></div>
     <p class="note" id="euChave"></p>
     <details id="compDet">
      <summary id="compSum">Enviar comprovante</summary>
      <div class="stack s" style="padding-top:6px">
       <p class="note" id="compTxt">Anexe a imagem ou o PDF do comprovante, ou mande pelo WhatsApp do organizador.</p>
       <div class="row"><input type="file" id="arq" accept="image/*,application/pdf" style="max-width:280px;padding:10px"><a class="btn wa" id="waBtn" href="#" target="_blank" rel="noopener">Enviar no WhatsApp</a></div>
       <p class="note msg" id="msgComp" role="status"></p>
      </div>
     </details>
    </div>

    <div id="blocoPago" class="stack s" hidden>
     <div class="pago" id="pagoBox"><span class="check" aria-hidden="true"></span><div><b>Pagamento confirmado</b><span id="pagoDet"></span></div></div>
     <div class="row"><button type="button" class="gold sm" id="bComp">Baixar comprovante</button><button type="button" class="sec sm" id="bCompS" hidden>Compartilhar comprovante</button><a class="btn sec sm" id="bRecAsaas" href="#" target="_blank" rel="noopener" hidden>Ver recibo do Asaas</a></div>
     <p class="note" style="font-size:13px">O comprovante é do bolão, com as suas cotas. <span id="recAsaasTxt" hidden>O recibo do Asaas é o comprovante oficial do seu Pix.</span></p>
     <p class="note" id="complOk" hidden><b>Complemento pago. Obrigado!</b></p>
     <div class="inset stack s" id="boxCompl" hidden>
      <b>Falta um complemento da sua cota</b>
      <p id="complTxt"></p>
      <p class="note msg erro" id="complErro" role="alert"></p>
      <div class="pagar" id="complArea">
       <div class="stack">
        <button type="button" id="bComplCopiar" class="full">Copiar código Pix do complemento</button>
        <div class="code" id="complCode" aria-label="Código Pix copia e cola do complemento"></div>
        <p class="note" id="complAuto"></p>
       </div>
       <div class="qrBox stack s"><div class="qr" id="complQr" aria-label="QR code Pix do complemento"></div></div>
      </div>
     </div>
     <div class="inset stack s" id="boxDevol" hidden>
      <b>Você tem um valor para receber de volta</b>
      <p id="devolTxt"></p>
      <div class="row"><a class="btn wa sm" id="bDevolWa" href="#" target="_blank" rel="noopener">Falar com o organizador</a></div>
     </div>
    </div>

    <p class="note" id="euConv" hidden></p>
    <div class="row" id="atalhos"><button type="button" class="gold sm" data-ir="mais" id="bMeusConv" hidden>Meus convidados</button><button type="button" class="sec sm" data-ir="premio">Ver quanto posso ganhar</button><button type="button" class="sec sm" data-ir="bolao">Ver quem está no bolão</button></div>
   </div>
  </section>
 </div>

 <div class="aba stack" data-aba="premio" hidden>
  <p class="card note" id="premioVazio" hidden>Ainda não há cotas no bolão. Assim que alguém entrar, a conta do prêmio aparece aqui.</p>
  <div id="blocoSonho" class="sonho stack s" hidden>
   <div class="rot" id="sonhoRot">SE O BOLÃO ACERTAR A SENA</div>
   <div><div class="gde" id="sonhoVal">–</div><div class="note" id="sonhoSub"></div></div>
   <ul class="fatos" id="sonhoFatos"></ul>
   <p class="note" id="sonhoNota" style="font-size:13px"></p>
  </div>
  <button type="button" class="gold full" id="premioCta" data-ir="inicio" hidden>Quero participar</button>
  <div id="blocoRico" class="rico stack s" hidden>
   <div class="rot">E SE GANHAR?</div>
   <h3 id="ricoTit">O que dá para fazer com o prêmio</h3>
   <div id="ricoSelic" class="stack s" hidden>
    <b id="selicTit">No Tesouro Selic hoje</b>
    <div class="duo"><div><span class="note">Rende por mês (bruto)</span><b id="selicMes">–</b></div><div><span class="note">Rende por ano (bruto)</span><b id="selicAno">–</b></div></div>
    <p id="selicRec"></p>
   </div>
   <div class="stack s"><b>Ou gastar em, por exemplo:</b><ul class="compras" id="ricoCompras"></ul></div>
   <p class="note" id="ricoNota" style="font-size:13px"></p>
  </div>
 </div>

 <div class="aba stack" data-aba="bolao" hidden>
  <div class="ticket" aria-live="polite">
   <div class="tTop"><span>Nosso bolão</span><small id="tLim">até 100 cotas</small></div>
   <div class="tMid"><div class="tJogos" id="jogos">Jogos a definir</div><div class="tCorte"></div></div>
   <div class="big">
    <div><b id="nPess">–</b><small>pessoas</small></div>
    <div><b id="nCot">–</b><small>cotas</small></div>
    <div><b id="vCota">–</b><small>por cota</small></div>
   </div>
   <div class="bar"><i id="barI"></i></div>
   <p class="fase" id="faseTxt"></p>
  </div>
  <section class="card stack" id="cardMeta" hidden>
   <h2 id="metaTit">Meta do grupo</h2>
   <p id="metaAgora"></p>
   <div id="metaProx" class="stack s"><div class="meta"><i id="metaBar"></i></div><p id="metaProxTxt"></p></div>
   <div id="metaHoje" class="duo vezes" hidden></div>
   <ol class="escada" id="metaEscada" hidden></ol>
   <p id="metaCheio" style="font-weight:600" hidden></p>
   <p class="note" id="metaNota" style="font-size:13px"></p>
  </section>
  <section class="card stack" id="cardJogos" hidden>
   <div><h2>Nossos jogos</h2><p class="note" style="margin-top:4px" id="jogosSub"></p></div>
   <ul class="jogosL" id="jogosLista"></ul>
  </section>
  <section class="card stack s" id="blocoRecibos" hidden>
   <h2>Recibos da lotérica</h2>
   <p class="note">Fotos publicadas pelo organizador. Toque para ampliar.</p>
   <div class="recs" id="recLista"></div>
  </section>
  <section class="card stack" id="cardSetores" hidden>
   <div><h2>Ranking dos setores</h2><p class="note" id="setNota" style="margin-top:4px"></p></div>
   <ol class="rank" id="setLista"></ol>
  </section>
  <section class="card stack s" id="cardConta" hidden>
   <h2>Números e cotas</h2>
   <p>Os números dos jogos e as cotas de cada pessoa aparecem só para quem está no bolão.</p>
   <div class="row"><button type="button" id="bContaEntrar">Entrar com o WhatsApp</button></div>
  </section>
  <section class="card stack" id="cardLista">
   <div><h2>Quem está no bolão</h2><p class="note" id="resumo" style="margin-top:4px">Carregando…</p></div>
   <ul class="list" id="lista"></ul>
  </section>
 </div>

 <div class="aba stack" data-aba="mais" hidden>
  <div id="maisEu" class="stack" style="gap:16px" hidden>
   <section class="card stack s">
    <h2>Seu link pessoal</h2>
    <p class="note">Guarde este link: é por ele que você volta para ver o valor e pagar.</p>
    <div class="code" id="euLink"></div>
    <div class="row"><button type="button" class="sec sm" id="bLink">Copiar link</button><button type="button" class="sec sm" id="bShare" hidden>Enviar para mim</button><button type="button" class="gold sm" id="bInstalar" hidden>Instalar o app</button></div>
    <p class="note" id="acessoTel" hidden></p>
    <p class="note" id="iosDica" hidden>Para instalar no iPhone: toque em Compartilhar e depois em "Adicionar à Tela de Início". O app abre direto no seu link.</p>
   </section>
   <section class="card stack s" id="blocoSetor">
    <label for="euSetor" style="margin:0;font-size:16px">${h(c.setorRotulo)} (opcional)</label>
    <select id="euSetor"><option value="">${h(c.setorFora)}</option></select>
    <p class="note msg" id="msgSetor" role="status"></p>
   </section>
   <section class="card stack" id="blocoConvite">
    <div><h2>Seu link de convite</h2><p class="note" id="convTxt" style="margin-top:4px"></p></div>
    <div id="convAcoes" class="stack s">
     <div class="code" id="convLink"></div>
     <div class="row"><a class="btn wa" id="bConvite" href="#" target="_blank" rel="noopener">Mandar no WhatsApp</a><button type="button" class="sec" id="bConvCopiar">Copiar link de convite</button></div>
    </div>
    <div class="stack s"><b id="convTit">Quem entrou pelo seu convite</b><ul class="list" id="convLista"></ul></div>
   </section>
  </div>
  <section class="card stack">
   <h2>Combinado</h2>
   <ul style="padding-left:18px;margin:0" class="stack s">
    <li>Um bolão só, registrado na lotérica como Bolão Caixa: até 10 jogos, todos com a mesma quantidade de dezenas, de 2 a 100 cotas.</li>
    <li id="regraValor">O valor da cota é o custo dos jogos dividido pelo total de cotas, arredondado para cima nos centavos.</li>
    <li>Quando o organizador fecha as cotas e escolhe os jogos, as inscrições encerram e o Pix aparece. Só participa quem estiver como pago antes do registro.</li>
    <li>Antes do sorteio o organizador publica a foto dos recibos. Prêmio dividido pelo número de cotas. O valor divulgado pela Caixa já é líquido de Imposto de Renda, e o prazo para retirar é de 90 dias.</li>
   </ul>
   <p class="note">${notaEvento(c)}</p>
  </section>
  <section class="card stack s" id="contato" hidden>
   <h2>Fale com o organizador</h2>
   <p>Perdeu o seu link ou tem alguma dúvida? Chame no WhatsApp.</p>
   <div class="row"><a class="btn wa" id="contatoZap" href="#" target="_blank" rel="noopener"></a></div>
  </section>
 </div>
</main>
<script>
{
var ABAS=['inicio','premio','bolao','mais'];
${cfgJs(c)}
${COMUM_JS}
var token=(location.pathname.match(/^\\/p\\/([a-f0-9]{32})$/)||[])[1]||null;
try{if(token)localStorage.setItem('bolaoToken',token);else token=localStorage.getItem('bolaoToken')}catch(e){}
// link de convite (/c/codigo): guarda de quem veio o convite até a pessoa se inscrever
var conv=(location.pathname.match(/^\\/c\\/([a-f0-9]{16})$/)||[])[1]||null;
try{if(conv)localStorage.setItem('bolaoConvite',conv);else conv=localStorage.getItem('bolaoConvite')}catch(e){}
if(conv&&!token)api('/api/convite?c='+conv).then(function(d){$('convBanner').hidden=false;$('convBanner').textContent='Você está entrando pelo convite de '+d.nome+'.'}).catch(function(){conv=null;try{localStorage.removeItem('bolaoConvite')}catch(x){}});
if(token&&location.pathname!=='/p/'+token)history.replaceState(null,'','/p/'+token+location.hash);
var entAberto=false,setoresOk=false,est=null,eu=null,euOk=!token,ini=Date.now(),compIni=false,eraPago=null,complAtual='',tinhaCompl=false,recKey=null,melhor=0,instalar=null;
var PREMIO=CFG.premio||0,PTXT=CFG.premioTxt||brl(PREMIO),SORTEIO=CFG.sorteioEm||0,PRECO=CFG.precoAposta;
function manifesto(){if(token)$('manif').href='/manifest.webmanifest?t='+token}
manifesto();

function pintaEstado(){
 if(!est)return;
 var st=est.site||{},sor=st.sorteio,pg=est.fase==='pagamento',ps=est.participantes,oc=!!est.oculto,np=oc?est.totalPessoas:ps.length,tot=est.totalCotas,pagos=oc?est.totalPagos:ps.filter(function(p){return p.pago}).length;
 $('nPess').textContent=np;mostra('cardConta',oc);mostra('cardLista',!oc);$('nCot').textContent=tot;
 $('vCota').textContent=pg?brl(st.cotaAcerto>0?st.cotaAcerto:est.valorCota):'a definir';
 $('tLim').textContent=pg?'cotas fechadas':'até '+est.maxCotas+' cotas';
 $('barI').style.width=(pg?(np?Math.round(100*pagos/np):0):Math.min(100,Math.round(100*tot/est.maxCotas)))+'%';
 $('chip').textContent=sor?'Sorteio realizado':pg?'Pagamento aberto':'Inscrições abertas';$('chip').className='chip'+(pg?' pg':'');
 $('faseTxt').textContent=sor?'O resultado está logo abaixo.':pg?'Cotas fechadas e jogos escolhidos. '+pl(pagos,'pessoa já pagou','pessoas já pagaram')+' de '+np+'.':(st.cotaFixa>0?'Cada cota custa '+brl(st.cotaFixa)+'. O Pix aparece quando o organizador fechar as cotas e escolher os jogos.':'O valor da cota sai quando o organizador fechar as cotas e escolher os jogos.'+(st.valorPrevisto>0?' Não passa de '+brl(Math.floor(st.valorPrevisto)+1)+' e pode ser menos: depende do número de cotas.':''));
 var fx=st.cotaFixa>0?st.cotaFixa:0;
 $('regraValor').textContent=fx?'A cota tem valor fixo de '+brl(fx)+'.':'O valor da cota é o custo dos jogos dividido pelo total de cotas, arredondado para cima nos centavos.';
 var teto=fx?'Cada cota custa '+brl(fx)+'.':st.valorPrevisto>0?'O valor de cada cota não passa de '+brl(Math.floor(st.valorPrevisto)+1)+' e pode ser menos: depende do número de cotas no fechamento.':'';
 $('notaValor').textContent='Você não paga agora. '+(teto||'O valor sai quando o organizador fechar as cotas e escolher os jogos.');
 $('jogos').textContent=pg?desc(est.plano):'Jogos a definir';
 $('resumo').textContent=ps.length?pl(ps.length,'pessoa','pessoas')+' · '+pl(tot,'cota','cotas')+(pg?' · '+pl(pagos,'pagou','pagaram'):''):'Ninguém entrou ainda. Seja o primeiro.';
 if(est.whatsapp){
  var wl='https://wa.me/'+est.whatsapp+'?text='+encodeURIComponent('Oi! Perdi meu link do '+CFG.titulo+'.');
  ['perdeu','contato'].forEach(function(k){mostra(k,true);$(k+'Zap').href=wl;$(k+'Zap').textContent=(k==='contato'?'WhatsApp ':'')+zap(est.whatsapp)});
  $('avisoZap').href='https://wa.me/'+est.whatsapp+'?text='+encodeURIComponent('Oi! Quero combinar a retirada do recibo do '+CFG.titulo+'.');
 }
 $('lista').innerHTML=ps.map(function(p){return '<li'+(p.organizador?' class="orgLi"':'')+'><span>'+esc(p.nome)+(p.organizador?' <span class="pill org">Organizador</span>':'')+'</span><span class="q">'+pl(p.cotas,'cota','cotas')+(p.pago===null?'':' <span class="pill '+(p.pago?'ok">Pago':'pend">Pendente')+'</span>')+'</span></li>'}).join('');
 var porCota=tot?Math.floor(PREMIO*100/tot)/100:0;
 mostra('teaser',!pg&&tot>0&&PREMIO>0);if(!pg&&tot>0&&PREMIO>0)$('teaser').textContent='Com as '+tot+' cotas de hoje, cada cota levaria '+brl(porCota)+' do prêmio de '+PTXT+'.';
 // resultado do sorteio
 var js=(st.jogos||[]).map(function(j,i){return j?{n:i+1,d:j}:null}).filter(Boolean);melhor=0;mostra('resultado',!!sor);
 if(sor){
  $('resBolas').innerHTML=bolas(sor.dezenas,null,'ouro');
  $('resJogos').innerHTML=js.map(function(j){var a=j.d.filter(function(n){return sor.dezenas.indexOf(n)>=0}).length;if(a>melhor)melhor=a;return '<li><span class="note">Jogo '+j.n+' · <b>'+pl(a,'acerto','acertos')+'</b></span><div class="bolas">'+bolas(j.d,sor.dezenas)+'</div></li>'}).join('');
  $('resTxt').textContent=sor.premio>0?'O bolão ganhou '+brl(sor.premio)+'! Cada cota leva '+brl(Math.floor(sor.premio*100/tot)/100)+'.':oc?'Entre com o seu WhatsApp para ver os jogos e os acertos.':!js.length?'O organizador ainda não registrou aqui os jogos do bolão.':melhor>=4?'O bolão fez '+(melhor===6?'a sena':melhor===5?'a quina':'a quadra')+'! O organizador vai informar o valor do prêmio.':'Não foi dessa vez. O melhor jogo fez '+pl(melhor,'acerto','acertos')+'.';
 }
 // meta do grupo
 var V=st.valorPrevisto,M=st.metaCotas,D=st.metaDezenas,temMeta=!pg&&!sor&&tot>0&&(V>0||M>0);mostra('cardMeta',temMeta);
 var escada=temMeta&&D>=6&&V>0;mostra('metaEscada',escada);mostra('metaCheio',escada);
 if(escada){
  // metas em degraus: cada jogo a mais de D dezenas vira uma meta, com as cotas necessárias para a cota não passar do teto
  var tt=st.cotaFixa>0?st.cotaFixa:Math.floor(V)+1,cj=comb(D,6),deg=[],atual=null,prox=null;
  for(var q=1;q<=10;q++){var cst=q*cj*PRECO,nec=Math.max(2,Math.ceil(cst/tt-1e-9));if(nec<=est.maxCotas)deg.push({jogos:q,dezenas:D,custo:cst,nec:nec,comb:q*cj})}
  deg.forEach(function(g){if(g.nec<=tot)atual=g;else if(!prox)prox=g});
  var porCt=function(g,n){return st.cotaFixa>0?brl(st.cotaFixa):brl(Math.ceil(g.custo*100/n-1e-9)/100)},base=atual?atual.nec:0;
  $('metaTit').textContent='Metas do grupo: jogos de '+D+' dezenas';
  $('metaAgora').innerHTML=prox?'Próxima meta: <b>'+prox.nec+' cotas</b>. Faltam <b>'+pl(prox.nec-tot,'cota','cotas')+'</b> para o '+prox.jogos+'º jogo. Já são '+tot+'.':'<b>Todas as metas batidas:</b> já são '+pl(tot,'cota','cotas')+'.';
  mostra('metaProx',true);$('metaBar').style.width=(prox?Math.min(100,Math.round(100*(tot-base)/(prox.nec-base))):100)+'%';
  $('metaProxTxt').innerHTML='Jogando sozinho, com 1 aposta simples de '+brl(PRECO)+', a chance de acertar a sena é de <b>1 em 50.063.860</b>, cerca de 1 em 50 milhões. Participando do bolão, a sua chance de ganhar é muito maior:';
  mostra('metaHoje',!!(atual||prox));
  $('metaHoje').innerHTML=(atual?caixaMeta('Hoje, com '+pl(tot,'cota','cotas'),atual,porCt(atual,tot)+' por cota'):'')+(prox?caixaMeta('Na próxima meta, com '+prox.nec+' cotas',prox,porCt(prox,prox.nec)+' por cota'):'');
  $('metaEscada').innerHTML=deg.filter(function(g){return !atual||g.jogos>=atual.jogos}).map(function(g){var f=g.nec<=tot,px=g===prox;return '<li class="'+(f?'feita':px?'prox':'')+'"><span class="topo"><b>'+g.nec+' cotas</b>'+(f?'<span class="pill ok">Meta batida</span>':px?'<span class="pill pend">Faltam '+(g.nec-tot)+'</span>':'')+'</span><span>'+desc(g)+' · '+num(g.comb)+' vezes mais chance · 1 em '+num(Math.round(50063860/g.comb))+'</span><span class="note">'+porCt(g,g.nec)+' por cota com '+g.nec+' cotas</span></li>'}).join('');
  var ult=deg[deg.length-1];
  $('metaCheio').textContent=ult?'Com o bolão cheio ('+est.maxCotas+' cotas): '+desc(ult)+', '+porCt(ult,est.maxCotas)+' por cota.':'';
  if(st.cotaFixa>0)$('metaNota').textContent='Cada cota custa '+brl(st.cotaFixa)+'. A chance é do bolão inteiro, e o prêmio é dividido pelas cotas. Os jogos saem no fechamento.';else $('metaNota').textContent='O valor da cota é o custo dos jogos dividido pelas cotas: nunca passa de '+brl(tt)+', e depois de cada meta cada cota nova deixa o valor um pouco menor. A chance é do bolão inteiro, e o prêmio é dividido pelas cotas. O valor final e os jogos saem no fechamento.';
 }else if(temMeta&&M>0){
  // meta de cotas definida pelo organizador: mostra o melhor bolão que cabe no orçamento da meta
  var alvo=V>0?melhorPlano(M*V):null,hoje=V>0?melhorPlano(tot*V):null,bateu=tot>=M;
  $('metaTit').textContent='Meta do grupo: '+M+' cotas';
  $('metaAgora').innerHTML=bateu?'<b>Meta batida:</b> já são '+pl(tot,'cota','cotas')+'.':'Faltam <b>'+pl(M-tot,'cota','cotas')+'</b>. Já são '+tot+' de '+M+'.';
  mostra('metaProx',true);$('metaBar').style.width=Math.min(100,Math.round(100*tot/M))+'%';
  var ref=bateu?hoje:alvo,nc=bateu?tot:M;
  // comparação com quem joga sozinho: 1 aposta simples = 1 combinação em 50.063.860
  $('metaProxTxt').innerHTML=ref?'Jogando sozinho, com 1 aposta simples de '+brl(PRECO)+', a chance de acertar a sena é de <b>1 em 50.063.860</b>, cerca de 1 em 50 milhões. Participando do bolão, a sua chance de ganhar é muito maior:':'';
  mostra('metaHoje',!!ref);
  if(ref)$('metaHoje').innerHTML=bateu?caixaMeta('Hoje, com '+pl(tot,'cota','cotas'),hoje):(hoje?caixaMeta('Hoje, com '+pl(tot,'cota','cotas'),hoje):'')+caixaMeta('Batendo a meta de '+M+' cotas',alvo);
  $('metaNota').textContent=V>0?'O valor de cada cota não passa de '+brl(Math.floor(V)+1)+' e pode ser menos: depende do número de cotas no fechamento. A chance é do bolão inteiro, e o prêmio é dividido pelas cotas. Conta feita com '+brl(V)+' por cota.':'';
 }else if(temMeta){
  mostra('metaHoje',false);$('metaTit').textContent='Meta do grupo';
  var orc=tot*V,ag=null,px=null;
  for(var dz=6;dz<=15;dz++){var custo=comb(dz,6)*PRECO;if(custo<=orc)ag={d:dz,c:custo};else{px={d:dz,c:custo,f:Math.ceil(custo/V)-tot};break}}
  if(px&&tot+px.f>est.maxCotas)px=null;
  $('metaAgora').textContent=ag?'Com '+pl(tot,'cota','cotas')+' a '+brl(V)+', já dá para 1 jogo de '+ag.d+' dezenas, com chance de sena de 1 em '+num(Math.round(50063860/comb(ag.d,6)))+'.':'Com '+pl(tot,'cota','cotas')+' a '+brl(V)+' ainda não dá para um jogo de 6 dezenas.';
  mostra('metaProx',!!px);
  if(px){$('metaBar').style.width=Math.min(100,Math.round(100*orc/px.c))+'%';$('metaProxTxt').innerHTML='Faltam <b>'+pl(px.f,'cota','cotas')+'</b> para um jogo de '+px.d+' dezenas'+(ag?', com '+num(Math.round(10*comb(px.d,6)/comb(ag.d,6))/10)+' vezes mais chance':'')+'.'}
  $('metaNota').textContent='Conta feita com o valor por cota previsto pelo organizador. O valor final e os jogos saem no fechamento.';
 }
 // ranking dos setores
 var ss=est.setores||[];mostra('cardSetores',ss.length>0);
 if(ss.length){
  var topo=ss[0].cotas,ganhou=sor&&sor.premio>0;
  $('setNota').textContent=ganhou?'Cotas de cada setor e quanto do prêmio foi para ele.':'Cotas de cada setor e quanto ele leva se o bolão acertar a sena sozinho.';
  $('setLista').innerHTML=ss.map(function(x,i){var v=ganhou?Math.floor(sor.premio*100*x.cotas/tot)/100:Math.floor(PREMIO*100*x.cotas/tot)/100;return '<li><div class="rl"><span><span class="pos">'+(i+1)+'º</span><b>'+esc(x.nome)+'</b></span><span class="note" style="white-space:nowrap">'+pl(x.cotas,'cota','cotas')+' · '+pl(x.pessoas,'pessoa','pessoas')+'</span></div><div class="meta"><i style="width:'+Math.max(4,Math.round(100*x.cotas/topo))+'%"></i></div><span class="vl">'+brl(v)+'</span></li>'}).join('');
 }
 if(!setoresOk&&est.listaSetores){setoresOk=true;$('setor').innerHTML=opSetores(est.listaSetores,'',CFG.setorFora);$('euSetor').innerHTML=opSetores(est.listaSetores,eu?eu.setor:'',CFG.setorFora)}
 mostra('cardJogos',js.length>0&&pg&&!sor);$('jogosSub').textContent=st.registradoEm?'Números registrados na lotérica.':'Números escolhidos. Falta registrar na lotérica.';
 if(js.length)$('jogosLista').innerHTML=js.map(function(j){return '<li><span class="note">Jogo '+j.n+'</span><div class="bolas'+(j.d.length<=10?' lin':'')+'">'+bolas(j.d)+'</div></li>'}).join('');
 pintaEu();relogio();pintaMax();
}
function pintaEu(){
 var pronto=!!est&&euOk,pg=!!est&&est.fase==='pagamento';
 mostra('boxCarrega',!pronto);mostra('boxInscricao',pronto&&!eu&&!pg);mostra('boxFechado',pronto&&!eu&&pg);mostra('boxEu',pronto&&!!eu);mostra('boxEntrar',pronto&&!eu);if(pronto&&!eu&&pg&&!entAberto){entAberto=true;$('boxEntrar').open=true}
 if(!pronto)return;
 mostra('avisoReg',pg&&(!eu||!eu.pago)&&!!(est.site||{}).registradoEm&&!(est.site||{}).sorteio);
 mostra('maisEu',!!eu);
 pintaPremio();
 if(!eu){mostra('blocoRecibos',false);mostra('ptInicio',false);if(pg)$('waOrg').href='https://wa.me/'+est.whatsapp+'?text='+encodeURIComponent('Oi! Queria falar sobre o '+CFG.titulo+'.');return}
 var st=est.site||{},sor=st.sorteio,tot=est.totalCotas,epg=eu.fase==='pagamento',pago=eu.pago,qt=pl(eu.cotas,'cota','cotas'),ns=eu.numeros||[];
 $('euNome').textContent='Olá, '+eu.nome.split(' ')[0]+'!';
 var et=etapa(),pos={'':0,pagando:1,fechado:2,numeros:3,feito:4,sorteio:5}[et]||0;
 $('p2').className=pago?'feito':epg?'atual':'';
 $('p3').className=pago&&pos>=3?'feito':pago&&pos===2?'atual':'';
 $('p4').className=pago&&pos>=4?'feito':pago&&pos===3?'atual':'';
 $('p5').className=pago&&eu.entregueEm?'feito':pago&&pos>=4?'atual':'';
 $('euInfo').textContent=pago&&!epg?'Você está no bolão com '+qt+' e o seu pagamento já está confirmado.':epg?(pago?(pos>=4?(eu.entregueEm?'Tudo certo, a sua cota já está com você. Agora é torcer.':'O bolão está feito. Falta só pegar a sua cota.'):pos===3?'Pagamento confirmado e números escolhidos. Falta o organizador registrar o bolão.':pos===2?'Pagamento confirmado. Falta o organizador escolher os números.':'Pagamento confirmado. Agora é esperar o prazo de pagamento dos outros.'):(pos>=2?'O pagamento deste bolão foi encerrado e o seu não foi confirmado.':'As cotas foram fechadas. Falta só o seu Pix.')):'Você está no bolão com '+qt+'. Não precisa pagar agora: o Pix aparece aqui quando o organizador escolher os jogos.'+(st.cotaFixa>0?' Cada cota custa '+brl(st.cotaFixa)+'.':st.valorPrevisto>0?' Cada cota sai por no máximo '+brl(Math.floor(st.valorPrevisto)+1)+', talvez menos: depende do número de cotas.':'');
 var semPix=epg&&!pago&&pos>=2&&!eu.liberado;
 mostra('blocoCotas',!epg&&!pago);mostra('blocoPagar',epg&&!pago&&!semPix);mostra('blocoPago',epg&&pago);
 if(!epg&&!pago&&document.activeElement!==$('euCotas')&&$('bCotas').disabled)$('euCotas').value=eu.cotas;
 if(document.activeElement!==$('euSetor')&&!salvandoSetor)$('euSetor').value=eu.setor||'';
 $('euLink').textContent=location.origin+'/p/'+token;
 mostra('blocoNums',ns.length>0);
 if(ns.length){$('numsTit').textContent=(ns.length>1?'Suas cotas: nº ':'Sua cota: nº ')+nums(ns)+' de '+tot;$('numsLista').innerHTML=ns.map(function(n){return '<span>'+n+'</span>'}).join('')}
 // retirada do recibo
 var reg=epg&&pago&&!!st.registradoEm;mostra('blocoEntrega',reg);
 if(reg){
  var qual=ns.length?(ns.length>1?'as suas cotas nº ':'a sua cota nº ')+nums(ns):'a sua cota';
  $('blocoEntrega').className='entrega stack s'+(eu.entregueEm?' feita':'');mostra('entZap',!eu.entregueEm);
  $('entTit').textContent=eu.entregueEm?'Cota entregue':'O bolão foi feito';
  $('entTxt').textContent=eu.entregueEm?'Você recebeu '+qual+' em '+dh(eu.entregueEm)+'. Guarde bem o recibo.':'Os jogos já foram registrados na lotérica. Pegue '+qual+' com o organizador'+(eu.indicadoPor?' ou com '+eu.indicadoPor+', que te passou o link':'')+'.';
  $('entZap').href='https://wa.me/'+eu.whatsapp+'?text='+encodeURIComponent('Oi! Sou '+eu.nome+' e quero combinar para pegar '+qual.replace('as suas','as minhas').replace('a sua','a minha')+' do bolão.');
 }
 // pagamento encerrado para quem não pagou: some o Pix e fica o aviso
 mostra('pgFechado',semPix);
 if(semPix){$('pgFechadoTxt').textContent='O pagamento foi encerrado'+(st.pagarAte?' em '+dh(st.pagarAte):'')+' e o seu não foi confirmado, então você não está neste bolão. Se acha que houve engano, fale com o organizador.';$('pgFechadoZap').href='https://wa.me/'+eu.whatsapp+'?text='+encodeURIComponent('Oi! Sou '+eu.nome+'. O pagamento do bolão encerrou e o meu não foi confirmado.')}
 mostra('ptInicio',(epg&&!pago&&!sor&&!semPix)||(reg&&!eu.entregueEm));
 // recibos, convite e comprovante
 var rs=eu.recibos||[],k=rs.join(',');mostra('blocoRecibos',rs.length>0);
 if(k!==recKey){$('entFotos').innerHTML=rs.map(function(id){var u='/api/recibo/'+id+'?t='+token;return '<a href="'+u+'" target="_blank" rel="noopener"><img loading="lazy" alt="Foto das cotas do bolão" src="'+u+'"></a>'}).join('')}
 if(k!==recKey){recKey=k;$('recLista').innerHTML=rs.map(function(id){var u='/api/recibo/'+id+'?t='+token;return '<a href="'+u+'" target="_blank" rel="noopener"><img loading="lazy" alt="Foto do recibo da lotérica" src="'+u+'"></a>'}).join('')}
 // convites: link para chamar gente e lista de quem entrou por ele
 var cv=eu.indicados||[],aberto=!epg&&!sor,lk=location.origin+'/c/'+eu.convite;
 mostra('convAcoes',aberto);$('convLink').textContent=lk;
 $('convTxt').textContent=aberto?'Mande este link para quem quiser entrar. Quem se inscrever por ele aparece na sua lista aqui embaixo, e assim você sabe para quem repassar as cotas. É só para convidar: ninguém entra na sua conta por ele.':'As inscrições estão encerradas. Abaixo, quem entrou pelo seu convite.';
 $('bConvite').href='https://wa.me/?text='+encodeURIComponent('Entrei no '+CFG.titulo+(PREMIO>0?', prêmio estimado de '+PTXT:'')+'. Entra também pelo meu link: '+lk);
 $('convTit').textContent=cv.length?'Quem entrou pelo seu convite: '+pl(cv.length,'pessoa','pessoas')+', '+pl(cv.reduce(function(t,x){return t+x.cotas},0),'cota','cotas'):'Quem entrou pelo seu convite';
 $('convLista').innerHTML=cv.map(function(x){return '<li><span><b>'+esc(x.nome)+'</b><span class="note" style="display:block">'+pl(x.cotas,'cota','cotas')+(x.numeros.length?' · nº '+nums(x.numeros):'')+'</span></span>'+(x.pago===null?'':'<span class="pill '+(x.pago?'ok">Pago':'pend">Pendente')+'</span>')+'</li>'}).join('')||'<li class="note">Ninguém entrou pelo seu link ainda.</li>';
 mostra('bMeusConv',cv.length>0);$('bMeusConv').textContent='Meus convidados ('+cv.length+')';
 mostra('euConv',!!eu.indicadoPor);if(eu.indicadoPor)$('euConv').textContent='Você entrou pelo convite de '+eu.indicadoPor+'.';
 mostra('acessoTel',!!eu.acessoTelEm);if(eu.acessoTelEm)$('acessoTel').textContent='Esta conta foi aberta pelo número de WhatsApp em '+dh(eu.acessoTelEm)+'. Se não foi você, fale com o organizador.';
 if(eraPago===false&&pago&&epg){$('pagoBox').className='pago novo';try{navigator.vibrate&&navigator.vibrate([120,60,120])}catch(x){}}
 eraPago=!!pago;
 var ra=String(eu.reciboAsaas||'').indexOf('https://')===0?eu.reciboAsaas:'';mostra('bRecAsaas',!!ra);mostra('recAsaasTxt',!!ra);if(ra)$('bRecAsaas').href=ra;
 if(epg&&pago)$('pagoDet').textContent=qt+' · '+brl(eu.valor)+'. '+(eu.pagoVia==='asaas'?'Confirmado automaticamente.':'Confirmado pelo organizador.')+(st.registradoEm?'':' Antes do sorteio o organizador publica a foto dos recibos.');
 var cp=epg&&pago?eu.complemento:null,dv=epg&&pago?eu.devolucao:null;
 mostra('boxCompl',!!cp);mostra('complOk',!!(epg&&pago&&tinhaCompl&&!cp));if(cp)tinhaCompl=true;
 if(cp){
  $('complTxt').textContent=(cp.msg?cp.msg+' ':'A cota ficou em '+brl(cp.cota)+'. ')+'Você pagou '+brl(cp.pago)+'; falta '+brl(cp.falta)+' para completar '+brl(cp.acerto)+' ('+eu.cotas+' × '+brl(cp.cota)+').';
  mostra('complArea',!!cp.pix);$('complErro').textContent=cp.pix?'':(cp.erro||'');
  if(cp.pix&&cp.pix!==complAtual){complAtual=cp.pix;$('complCode').textContent=cp.pix;qr($('complQr'),cp.pix)}
  $('complAuto').textContent=cp.auto?'Depois de pagar, a confirmação aparece aqui sozinha em instantes.':'Depois de pagar, mande o comprovante para o organizador.'}
 mostra('boxDevol',!!dv);
 if(dv){$('devolTxt').textContent='A cota ficou em '+brl(dv.cota)+' e você pagou '+brl(dv.pago)+'. Você tem '+brl(dv.valor)+' para receber de volta. Mande uma mensagem para o organizador para combinar a devolução.';$('bDevolWa').href='https://wa.me/'+eu.whatsapp+'?text='+encodeURIComponent('Oi! Sou '+eu.nome+', do '+CFG.titulo+'. Tenho '+brl(dv.valor)+' para receber de volta.')}
 if(epg&&!pago){
  $('euValor').textContent=brl(eu.valor);$('euDet').textContent=eu.cotas+' × '+brl(eu.valorCota)+' · '+desc(eu.plano);
  mostra('pixArea',!!eu.pix);$('pixErro').textContent=eu.pix?'':(eu.pixErro||'');
  if(eu.pix&&$('pixCode').textContent!==eu.pix){$('pixCode').textContent=eu.pix;qr($('pixQr'),eu.pix)}
  mostra('pulso',!!eu.auto&&!!eu.pix);
  $('euStatus').textContent=eu.comprovanteEm?'Comprovante enviado. Aguardando a confirmação.':eu.auto?'Aguardando o seu Pix. A confirmação aparece aqui sozinha, em até um minuto.':'Depois de pagar, envie o comprovante abaixo. O organizador confirma.';
  $('euChave').textContent='Recebedor: '+eu.recebedor+(eu.chave?' · chave '+eu.chave:'');
  $('compSum').textContent=eu.auto?'Pagou e não confirmou? Envie o comprovante':'Enviar comprovante';
  $('compTxt').textContent=eu.auto?'Normalmente não precisa. Se já passou de alguns minutos e continua pendente, anexe o comprovante ou mande pelo WhatsApp do organizador.':'Anexe a imagem ou o PDF do comprovante, ou mande pelo WhatsApp do organizador.';
  if(!compIni){compIni=true;$('compDet').open=!eu.auto}
  $('waBtn').href='https://wa.me/'+eu.whatsapp+'?text='+encodeURIComponent('Oi! Paguei o '+CFG.titulo+': '+eu.nome+', '+eu.cotas+' cota(s), '+brl(eu.valor)+'. Segue o comprovante.');
 }
}
// prêmio: vale para quem está inscrito (com as cotas dele) e para quem só está olhando (1 cota)
function pintaPremio(){
 var st=est.site||{},sor=st.sorteio,tot=est.totalCotas,epg=est.fase==='pagamento',n=eu?eu.cotas:1,pago=eu?eu.pago:true,f=[];
 var semP=!PREMIO&&!(sor&&sor.premio>0); // sem prêmio estimado na configuração não há conta para mostrar
 mostra('premioVazio',tot<1||semP);if(semP&&tot>=1)$('premioVazio').textContent='O prêmio estimado deste sorteio ainda não foi informado.';
 mostra('blocoSonho',tot>0&&!semP);mostra('premioCta',!eu&&!epg&&!sor);
 if(tot<1||semP){mostra('blocoRico',false);return}
 var porCota=Math.floor(PREMIO*100/tot)/100,meu=Math.floor(PREMIO*100*n/tot)/100,base=meu;
 var parte=eu?(n>1?'é a parte das suas '+n+' cotas':'é a parte da sua cota'):'é quanto leva cada cota';
 if(sor){
  var ganho=sor.premio>0?Math.floor(sor.premio*100*n/tot)/100:0;base=pago?ganho:0;
  $('sonhoRot').textContent='RESULTADO DO SORTEIO';
  $('sonhoVal').textContent=sor.premio>0?brl(ganho):melhor>=4?'Deu '+(melhor===6?'sena':melhor===5?'quina':'quadra')+'!':'Não foi dessa vez';
  $('sonhoSub').textContent=sor.premio>0?parte+' no prêmio de '+brl(sor.premio)+' do bolão.'+(pago?'':' Só recebe quem estava com o pagamento confirmado.'):melhor>=4?'O organizador vai informar o valor do prêmio.':'O bolão não levou prêmio neste sorteio.';
  $('sonhoFatos').innerHTML='';$('sonhoNota').textContent='';
 }else{
  $('sonhoRot').textContent=epg?'SE O BOLÃO ACERTAR A SENA':'SE O BOLÃO FECHASSE HOJE E ACERTASSE A SENA';
  $('sonhoVal').textContent=brl(meu);
  $('sonhoSub').textContent=parte+' no prêmio estimado de '+PTXT+'.';
  f.push(eu?'Cada cota leva <b>'+brl(porCota)+'</b> ('+(epg?'são ':'hoje são ')+tot+' cotas).':(epg?'O bolão fechou com ':'Hoje o bolão tem ')+'<b>'+pl(tot,'cota','cotas')+'</b>.');
  if(epg&&est.plano){var vezes=Math.round(50063860/est.plano.chance);f.push('Chance de sena do bolão: <b>1 em '+num(est.plano.chance)+'</b>'+(vezes>1?', '+num(vezes)+' vezes a de uma aposta simples.':'.'));if(eu)f.push('Você entra com <b>'+brl(eu.valor)+'</b> em '+desc(est.plano)+'.')}
  else f.push('Quanto mais cotas o grupo tiver, mais jogos dá para fazer e maior a chance.');
  $('sonhoFatos').innerHTML=f.map(function(x){return '<li>'+x+'</li>'}).join('');
  $('sonhoNota').textContent=(epg?'':'O valor muda conforme entram cotas. ')+'Vale se o bolão for o único ganhador; com mais ganhadores, o prêmio é dividido entre eles. O valor divulgado pela Caixa já é líquido de Imposto de Renda.';
 }
 var tx=est.taxas;mostra('blocoRico',base>=1000);
 if(base>=1000){
  $('ricoTit').textContent=(eu?'O que dá para fazer com ':'O que dá para fazer com o prêmio de 1 cota: ')+brl(base);
  var li=[];[[500000,'apartamento de R$ 500 mil','apartamentos de R$ 500 mil'],[100000,'carro de R$ 100 mil','carros de R$ 100 mil'],[20000,'viagem de R$ 20 mil','viagens de R$ 20 mil']].forEach(function(i){var q=Math.floor(base/i[0]);if(q>=1)li.push('<li><b>'+num(q)+'</b> '+(q===1?i[1]:i[2])+'</li>')});
  var anos=Math.floor(base/120000);if(anos>=1)li.push('<li><b>'+num(anos)+'</b> '+(anos===1?'ano':'anos')+' gastando R$ 10 mil por mês, sem aplicar nada</li>');
  $('ricoCompras').innerHTML=li.join('')||'<li>uma boa comemoração</li>';
  mostra('ricoSelic',!!tx);
  if(tx){
   var s=tx.selic/100,ip=tx.ipca/100,liq=s*0.85-0.002,real=(1+liq)/(1+ip)-1,rm=Math.pow(1+real,1/12)-1;
   $('selicTit').textContent='Aplicando tudo no Tesouro Selic hoje (Selic de '+pct(tx.selic)+' ao ano)';
   $('selicMes').textContent=brl(base*(Math.pow(1+s,1/12)-1));$('selicAno').textContent=brl(base*s);
   $('selicRec').innerHTML=rm>0?'Para nunca perder poder de compra, tire no máximo <b>'+pct(rm*100)+' ao mês</b>: cerca de <b>'+brl(base*rm)+' por mês</b>, para sempre. O resto do rendimento fica aplicado para repor a inflação.':'Com as taxas de hoje, o rendimento depois do imposto não cobre a inflação: qualquer retirada reduz o poder de compra.';
   $('ricoNota').textContent='Rendimentos em valor bruto. A retirada sugerida já desconta 15% de Imposto de Renda sobre o rendimento, 0,20% ao ano de custódia e a inflação (IPCA de '+pct(tx.ipca)+' em 12 meses'+(tx.ipcaRef?', até '+tx.ipcaRef:'')+'). Taxas do Banco Central, que mudam com o tempo. É uma simulação, não uma recomendação de investimento. Os preços dos exemplos são redondos, só para dar ideia.';
  }else $('ricoNota').textContent='Os preços dos exemplos são redondos, só para dar ideia.';
 }
}
function caixaMeta(rot,pl0,extra){var ch=Math.round(50063860/pl0.comb);return '<div><span class="note">'+rot+'</span><b>'+num(pl0.comb)+' vezes mais chance</b><span class="note"><b style="display:inline;font:inherit;font-weight:700;color:var(--ink)">1 em '+num(ch)+'</b> vs 1 em 50 milhões da aposta simples</span><span class="note">'+desc(pl0)+(extra?' · '+extra:'')+'</span></div>'}
// melhor bolão (até 10 jogos de mesma dezena) que cabe em um orçamento: o que cobre mais combinações
function melhorPlano(orc){var m=null;for(var dz=6;dz<=15;dz++)for(var q=1;q<=10;q++){var k=q*comb(dz,6),c=k*PRECO;if(c<=orc+0.001&&(!m||k>m.comb))m={jogos:q,dezenas:dz,custo:c,comb:k}}return m}
// quanto a pessoa paga no máximo com as cotas que está escolhendo (teto = valor previsto + R$ 1)
function pintaMax(){
 var V=est&&est.site?est.site.valorPrevisto:0,F=est&&est.site&&est.site.cotaFixa>0?est.site.cotaFixa:0,pg=!!est&&est.fase==='pagamento';
 [['cotas','maxForm'],['euCotas','maxEu']].forEach(function(x){
  var n=Math.floor(+$(x[0]).value),ok=(V>0||F>0)&&!pg&&n>=1&&n<=100;mostra(x[1],ok);
  if(ok)$(x[1]).textContent=F?'Com '+pl(n,'cota','cotas')+' você paga '+brl(n*F)+'.':'Com '+pl(n,'cota','cotas')+' você paga no máximo '+brl(n*(Math.floor(V)+1))+'. Pode ser menos.';
 });
}
// etapa do bolão depois que o pagamento abre: pagando -> fechado (prazo venceu) -> numeros (jogos escolhidos) -> feito (registrado na lotérica)
function etapa(){
 if(!est||est.fase!=='pagamento')return '';
 var st=est.site||{},Q=est.plano?est.plano.jogos:0,ok=est.oculto?st.jogosOcultos||0:(st.jogos||[]).filter(Boolean).length;
 if(st.sorteio)return 'sorteio';
 if(st.registradoEm)return 'feito';
 if(Q>0&&ok>=Q)return 'numeros';
 if(st.pagarAte&&Date.now()>=st.pagarAte)return 'fechado';
 return 'pagando';
}
var etapaVista=null,cfKey=null;
function relogio(){
 var st=(est&&est.site)||{},pg=!!est&&est.fase==='pagamento',e=$('conta'),t=falta(SORTEIO);
 e.hidden=!!st.sorteio||!SORTEIO;e.textContent=t?'Sorteio em '+t:'Sorteio realizado';
 var alvo=est?(pg?st.pagarAte:st.fechaEm):null,p=$('prazo');
 if(!alvo||st.sorteio||(pg&&etapa()!=='pagando'))p.hidden=true;else{var f=falta(alvo,true);p.hidden=false;p.textContent=(pg?'Pagar até ':'Inscrições até ')+dh(alvo)+(f?' · '+f:' · encerrado')}
 // cartão de situação no Início. Inscrições: contagem até fechar. Pagamento: contagem até o prazo, depois os avisos de cada etapa.
 var et=etapa(),pagou=!!eu&&eu.pago,cf={ver:false,rel:false,rot:'',txt:'',jogos:false};
 if(!est||st.sorteio){}
 else if(!pg){
  if(alvo){var a0=alvo-Date.now()<=0;cf={ver:true,rel:!a0,rot:a0?'INSCRIÇÕES NO FIM':'AS INSCRIÇÕES FECHAM EM',txt:a0?'O prazo terminou em '+dh(alvo)+'. O organizador vai fechar as cotas e liberar o pagamento a qualquer momento.':'Fecha em '+dh(alvo)+'. Depois disso ninguém mais entra nem muda as cotas, e o Pix de cada pessoa aparece aqui para pagar.'}}
 }else if(et==='pagando'){
  if(alvo){var falt=est.oculto?est.totalPessoas-est.totalPagos:est.participantes.filter(function(x){return !x.pago}).length;
   cf={ver:true,rel:true,rot:'O PAGAMENTO FECHA EM',txt:pagou?'Você já pagou. '+(falt?'Ainda '+(falt===1?'falta 1 pessoa pagar':'faltam '+falt+' pessoas pagarem')+' até '+dh(alvo)+'.':'Todo mundo já pagou.')+' Depois o organizador escolhe os números dos jogos.':(eu?'Pague até '+dh(alvo)+'. Só participa quem estiver como pago.':'Quem se inscreveu tem até '+dh(alvo)+' para pagar.')+' Depois o organizador escolhe os números dos jogos.'}}
 }else if(et==='fechado'){
  cf={ver:true,rel:false,rot:'PAGAMENTO ENCERRADO',txt:'O prazo terminou em '+dh(st.pagarAte)+'. Agora o organizador vai escolher os números dos jogos. Eles aparecem aqui assim que forem escolhidos.'};
 }else if(et==='numeros'){
  cf=est.oculto?{ver:true,rel:false,rot:'NÚMEROS ESCOLHIDOS',txt:'Os números já foram escolhidos. Entre com o seu WhatsApp para ver os jogos.',jogos:false}:{ver:true,rel:false,rot:'NÚMEROS ESCOLHIDOS',txt:'Estes são os jogos do bolão. Agora o organizador vai registrar o bolão na lotérica e avisar aqui quando estiver feito.',jogos:true};
 }
 mostra('contaFecha',cf.ver);
 if(cf.ver){
  mostra('cfRel',cf.rel);mostra('cfJogos',cf.jogos);$('cfRot').textContent=cf.rot;$('cfTxt').textContent=cf.txt;
  if(cf.rel){var sg=Math.max(0,Math.floor((alvo-Date.now())/1000));$('cfD').textContent=Math.floor(sg/86400);$('cfH').textContent=d2(Math.floor(sg%86400/3600));$('cfM').textContent=d2(Math.floor(sg%3600/60));$('cfS').textContent=d2(sg%60)}
  if(cf.jogos){var kj=JSON.stringify(st.jogos);if(kj!==cfKey){cfKey=kj;$('cfJogos').innerHTML=(st.jogos||[]).map(function(j,i){return j?'<li><span class="note">Jogo '+(i+1)+'</span><div class="bolas'+(j.length<=10?' lin':'')+'">'+bolas(j)+'</div></li>':''}).join('')}}
 }
 if(est&&pg&&!st.sorteio)$('chip').textContent={pagando:'Pagamento aberto',fechado:'Pagamento encerrado',numeros:'Números escolhidos',feito:'Bolão feito'}[et]||'Pagamento aberto';
 // quando a etapa muda sozinha (o prazo venceu com a página aberta), refaz o perfil
 if(et!==etapaVista){var primeira=etapaVista===null;etapaVista=et;if(!primeira&&est)pintaEu()}
 var q=$('pagarAte');
 var lib=!!eu&&eu.liberado&&!eu.pago;
 if(pg&&st.pagarAte){var g=falta(st.pagarAte);q.hidden=false;q.className='prazoP'+(g||lib?'':' fim');q.textContent=g?'Pague até '+dh(st.pagarAte)+'. Faltam '+g+'.':lib?'O prazo terminou em '+dh(st.pagarAte)+', mas o organizador liberou o seu pagamento. Pague o quanto antes.':'O prazo de pagamento terminou em '+dh(st.pagarAte)+'. Fale com o organizador.'}
 else if(pg&&lib&&etapa()!=='pagando'){q.hidden=false;q.className='prazoP';q.textContent='O pagamento já foi encerrado, mas o organizador liberou o seu. Pague o quanto antes.'}
 else q.hidden=true;
}
// o site foi atualizado com esta página aberta: recarrega, a não ser que a pessoa esteja preenchendo algo
var verPag='';
function novaVersao(v){
 if(!v)return;if(!verPag){verPag=v;return}if(v===verPag)return;
 var a=document.activeElement;if((a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))||$('nome').value||$('entTel').value)return;
 location.reload()}
function carrega(){
 api('/api/estado?'+(token?'t='+token:'v=1')).then(function(d){novaVersao(d.versao);est=d;pintaEstado()}).catch(function(){if(!est){$('chip').textContent='Sem conexão';$('boxCarrega').textContent='Não consegui carregar. Confira a internet e recarregue a página.'}});
 if(token)api('/api/eu?t='+token).then(function(d){eu=d;euOk=true;pintaEu();pintaMax()}).catch(function(e){if(/não encontrado/i.test(e.message)){try{localStorage.removeItem('bolaoToken')}catch(x){}token=null;eu=null;euOk=true;history.replaceState(null,'','/'+location.hash);pintaEu()}});
}
function ciclo(){
 var rapido=eu&&eu.fase==='pagamento'&&!eu.pago&&Date.now()-ini<15*60000;
 setTimeout(function(){if(!document.hidden)carrega();ciclo()},rapido?7000:30000);
}
document.addEventListener('visibilitychange',function(){if(!document.hidden){ini=Date.now();carrega()}});

function passo(id,d){var i=$(id);i.value=Math.max(1,Math.min(100,(+i.value||1)+d));i.dispatchEvent(new Event('input'))}
$('menos').onclick=function(){passo('cotas',-1)};$('mais').onclick=function(){passo('cotas',1)};
$('euMenos').onclick=function(){passo('euCotas',-1)};$('euMais').onclick=function(){passo('euCotas',1)};
$('cotas').addEventListener('input',pintaMax);$('euCotas').addEventListener('input',pintaMax);
$('euCotas').addEventListener('input',function(){$('bCotas').disabled=!eu||+$('euCotas').value===eu.cotas||!(+$('euCotas').value>=1)});
mascaraTel($('tel'));mascaraTel($('entTel'));
$('bConvCopiar').onclick=function(){copiar($('convLink').textContent,$('bConvCopiar'),'Copiar link de convite')};
function entrou(t){token=t;euOk=false;try{localStorage.setItem('bolaoToken',token);localStorage.removeItem('bolaoConvite')}catch(x){}history.replaceState(null,'','/p/'+token);manifesto();aba('inicio');carrega()}
$('bContaEntrar').onclick=function(){aba('inicio');$('boxEntrar').open=true;setTimeout(function(){$('boxEntrar').scrollIntoView({block:'center'});$('entTel').focus()},60)};
$('fEntrar').addEventListener('submit',function(e){
 e.preventDefault();$('bEntrar').disabled=true;aviso('msgEntrar','Procurando…');
 post('/api/entrar',{telefone:$('entTel').value}).then(function(d){aviso('msgEntrar','');entrou(d.token)}).catch(function(err){aviso('msgEntrar',err.message,'erro')}).finally(function(){$('bEntrar').disabled=false});
});
$('boxInscricao').addEventListener('submit',function(e){
 e.preventDefault();$('bIns').disabled=true;aviso('msgIns','Enviando…');
 post('/api/inscricao',{nome:$('nome').value,telefone:$('tel').value,cotas:+$('cotas').value,setor:$('setor').value,convite:conv,site:$('site').value}).then(function(d){
  if(!d.token){aviso('msgIns','Pronto!','bom');return}
  entrou(d.token);
 }).catch(function(err){aviso('msgIns',err.message,'erro');carrega()}).finally(function(){$('bIns').disabled=false});
});
$('bCotas').onclick=function(){
 $('bCotas').disabled=true;aviso('msgEu','Salvando…');
 post('/api/eu/cotas',{t:token,cotas:+$('euCotas').value}).then(function(){aviso('msgEu','Cotas atualizadas.','bom');carrega()}).catch(function(err){aviso('msgEu',err.message,'erro');$('bCotas').disabled=false;carrega()});
};
var salvandoSetor=false;
$('euSetor').addEventListener('change',function(){
 salvandoSetor=true;aviso('msgSetor','Salvando…');
 post('/api/eu/setor',{t:token,setor:$('euSetor').value}).then(function(){if(eu)eu.setor=$('euSetor').value;aviso('msgSetor',$('euSetor').value?'Setor salvo: '+$('euSetor').value+'.':'Setor removido.','bom');carrega()}).catch(function(err){aviso('msgSetor',err.message,'erro')}).finally(function(){salvandoSetor=false;$('euSetor').blur()});
});
$('bCopiar').onclick=function(){copiar($('pixCode').textContent,$('bCopiar'),'Copiar código Pix','Código copiado. Agora cole no app do banco')};
$('bComplCopiar').onclick=function(){copiar($('complCode').textContent,$('bComplCopiar'),'Copiar código Pix do complemento','Código copiado. Agora cole no app do banco')};
$('bLink').onclick=function(){copiar($('euLink').textContent,$('bLink'),'Copiar link')};
if(navigator.share){mostra('bShare',true);$('bShare').onclick=function(){navigator.share({title:'Meu link do bolão',text:'Meu link do '+CFG.titulo,url:$('euLink').textContent}).catch(function(){})}}
$('arq').addEventListener('change',function(){
 var f=$('arq').files[0];if(!f)return;aviso('msgComp','Enviando…');
 reduz(f).then(function(b){
  var tipo=b.type||f.type;if(tipo==='image/heic'||tipo==='image/heif'){throw new Error('Formato HEIC não aceito. Tire um print do comprovante e envie o print.')}
  if(b.size>1500000)throw new Error('Arquivo grande demais (máx. 1,5 MB).');
  return api('/api/eu/comprovante?t='+token,{method:'POST',headers:{'content-type':tipo},body:b});
 }).then(function(){aviso('msgComp','Comprovante enviado. O organizador confirma o pagamento.','bom');carrega()}).catch(function(err){aviso('msgComp',err.message,'erro')}).finally(function(){$('arq').value=''});
});

// comprovante de participação (imagem desenhada no próprio aparelho)
function caixa(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function comprovante(){
 var js=((est.site&&est.site.jogos)||[]).filter(Boolean),ns=eu.numeros||[],W=1080,H=900+(js.length?70+js.length*54:0),c=document.createElement('canvas');c.width=W;c.height=H;
 var x=c.getContext('2d'),D="'Bricolage Grotesque',Figtree,sans-serif",B='Figtree,system-ui,sans-serif',y=250,t=72;
 var g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#006b34');g.addColorStop(1,'#00a651');x.fillStyle=g;x.fillRect(0,0,W,H);
 caixa(x,50,50,W-100,H-100,40);x.fillStyle='#fff';x.fill();
 x.save();caixa(x,50,50,W-100,H-100,40);x.clip();var o=x.createLinearGradient(50,0,W-50,0);o.addColorStop(0,'#ffe066');o.addColorStop(1,'#f0a500');x.fillStyle=o;x.fillRect(50,50,W-100,120);x.restore();
 x.fillStyle='#201600';x.font='800 46px '+D;x.textBaseline='middle';var tt0=46;do{x.font='800 '+tt0+'px '+D;tt0-=2}while(x.measureText(CFG.titulo).width>W-200&&tt0>24);x.fillText(CFG.titulo,100,112);x.textBaseline='alphabetic';
 x.fillStyle='#47604f';x.font='700 28px '+B;x.fillText('COMPROVANTE DE PARTICIPAÇÃO',100,y);y+=84;
 x.fillStyle='#0b2416';do{x.font='800 '+t+'px '+D;t-=4}while(x.measureText(eu.nome).width>W-200&&t>28);x.fillText(eu.nome,100,y);y+=74;
 x.fillStyle='#00873f';x.font='800 48px '+D;x.fillText(ns.length?(ns.length>1?'Cotas nº ':'Cota nº ')+nums(ns)+' de '+est.totalCotas:pl(eu.cotas,'cota','cotas'),100,y);y+=84;
 x.fillStyle='#0b2416';x.font='600 34px '+B;
 [pl(eu.cotas,'cota','cotas')+' · '+brl(eu.valor),'Pagamento confirmado'+(eu.pagoEm?' em '+dh(eu.pagoEm):''),desc(est.plano)+' · chance de sena: 1 em '+num(est.plano?est.plano.chance:0),CFG.sorteioTxt?'Sorteio em '+CFG.sorteioTxt:''].filter(Boolean).forEach(function(l){x.fillText(l,100,y);y+=54});
 if(js.length){y+=26;x.fillStyle='#47604f';x.font='700 28px '+B;x.fillText('JOGOS REGISTRADOS NA LOTÉRICA',100,y);x.fillStyle='#0b2416';x.font='700 30px ui-monospace,Menlo,Consolas,monospace';js.forEach(function(j){y+=54;x.fillText(j.map(d2).join(' '),100,y)})}
 x.fillStyle='#47604f';x.font='600 28px '+B;x.fillText(location.host,100,H-96);
 return new Promise(function(r){c.toBlob(r,'image/png')});
}
function fazComprovante(){return (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(comprovante)}
$('bComp').onclick=function(){fazComprovante().then(function(b){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='comprovante-bolao.png';document.body.appendChild(a);a.click();a.remove()})};
try{if(navigator.canShare&&navigator.canShare({files:[new File([''],'a.png',{type:'image/png'})]})){mostra('bCompS',true);$('bCompS').onclick=function(){fazComprovante().then(function(b){return navigator.share({files:[new File([b],'comprovante-bolao.png',{type:'image/png'})],title:'Comprovante do bolão'})}).catch(function(){})}}}catch(e){}

// app instalável
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();instalar=e;mostra('bInstalar',true)});
window.addEventListener('appinstalled',function(){instalar=null;mostra('bInstalar',false)});
$('bInstalar').onclick=function(){if(instalar){instalar.prompt();instalar=null;mostra('bInstalar',false)}};
if(/iphone|ipad|ipod/i.test(navigator.userAgent)&&!(navigator.standalone||window.matchMedia('(display-mode: standalone)').matches))mostra('iosDica',true);
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(function(){});

ligaAbas();
relogio();setInterval(relogio,1000);
carrega();ciclo();
}
</script>
</body></html>`;
}

export function paginaAdmin(cfg) {
  const c = comCfg(cfg);
  return HEAD('Painel do bolão') + `<body>
<style>
.top{background:var(--verde);color:#fff;padding:18px 0}
.top .wrap{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}
.top h1{font-size:28px;font-weight:800}
.top a{color:#ffe066;font-weight:700;font-size:14px}
.faixa{border-radius:14px;padding:14px 16px;background:var(--pendBg);color:var(--pendInk);font-weight:600}
.faixa.pg{background:var(--okBg);color:var(--okInk)}
.faixa.alerta{background:var(--pendBg);color:var(--pendInk);border:2px solid var(--gold)}
.kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.kpis div{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px}
.kpis small{display:block;font-size:13px;line-height:1.35}
.kpis b{display:block;font-family:var(--display);font-size:24px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.2;color:var(--brandInk)}
tr.esc td{background:var(--okBg)}
.chance{display:flex;align-items:center;gap:8px;white-space:nowrap}.chance i{height:8px;background:var(--ouro);border-radius:4px;display:block}
.acoes{display:flex;flex-wrap:wrap;gap:6px}
.filtros{display:flex;flex-wrap:wrap;gap:6px}
.filtros button[aria-pressed=true]{background:var(--brand);color:#fff;border-color:var(--brand)}
.ponto{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--gold);margin-right:8px}
.ponto.on{background:#1faa59}
.campos{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}
.ents{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.ctLista{list-style:none;margin:0;padding:0}
.ctLista li{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--line)}
.ctLista li:last-child{border-bottom:0}
.ctLista .ctN{flex:0 0 92px;font-weight:800;font-size:17px;line-height:1.2;color:var(--brandInk)}
.ctLista .ctN small{display:block;font-size:12px;font-weight:700;color:var(--mute);text-transform:uppercase;letter-spacing:.04em}
.ctLista .ctQ{flex:1;min-width:0}
.ctLista .ctQ b{display:block;overflow-wrap:anywhere}
.ctLista li.ctOk{background:var(--okBg);margin:0 -14px;padding:12px 14px;border-bottom-color:transparent}
.ctLista button{flex:0 0 auto}
.ents button.ent{justify-content:space-between;text-align:left;min-height:52px;height:auto;padding:8px 14px;font-weight:600}
.ents li.entOk{display:flex;justify-content:space-between;align-items:center;gap:10px;background:var(--okBg);border-radius:12px;padding:8px 14px}
.duas{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:start}
.setorB{border:1px solid var(--line);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:10px}
.setorB.fech{background:var(--soft)}
.setorH{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.setorH b{font-family:var(--display);font-size:18px}
.volante{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:6px}
.volante button{min-height:44px;padding:0;border-radius:22px;background:var(--soft);color:var(--ink);border:1px solid var(--line);font-weight:700;font-variant-numeric:tabular-nums}
.volante button[aria-pressed=true]{background:var(--ouro);color:#201600;border-color:transparent}
.volante button:disabled{opacity:.35}
#jAbas button .feito{color:var(--okInk)}#jAbas button[aria-pressed=true] .feito{color:#fff}
.ults{list-style:none;margin:0;padding:0}
.ults li{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)}
.ults li:last-child{border-bottom:0}
.ults .qd{white-space:nowrap;text-align:right;font-variant-numeric:tabular-nums}
.recs .rc{position:relative}.recs .rc button{position:absolute;right:4px;top:4px;min-height:30px;padding:0 8px;font-size:12px}
@media(max-width:760px){
 .kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
 .campos,.duas{grid-template-columns:minmax(0,1fr)}
 .volante{grid-template-columns:repeat(6,minmax(0,1fr))}
 #tabPT thead{display:none}
 #tabPT tbody tr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 12px;padding:12px 0;border-bottom:1px solid var(--line)}
 #tabPT tbody tr:last-child{border-bottom:0}
 #tabPT td{border:0;padding:0}
 #tabPT td.cAcoes{grid-column:1/-1}
 #tabPT td.cCotas{text-align:right}#tabPT td.cCotas .nN{white-space:nowrap}
 #tabPT td.cValor{grid-column:1/-1;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
 #tabOp thead,#tabOp .cCusto{display:none}
 #tabOp tbody tr{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"j b" "v b" "c b";gap:2px 12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}
 #tabOp tbody tr:last-child{border-bottom:0}
 #tabOp tbody tr.esc{margin:0 -14px;padding:12px 14px;background:var(--okBg)}
 #tabOp td{border:0;padding:0;background:none!important}
 #tabOp .cJ{grid-area:j;font-weight:700}#tabOp .cV{grid-area:v}#tabOp .cV::after{content:" por cota";color:var(--mute);font-size:13px}#tabOp .cC{grid-area:c;font-size:13px;color:var(--mute)}#tabOp .cB{grid-area:b}
}
</style>
<div class="top"><div class="wrap"><h1>Painel do bolão</h1><a href="/" target="_blank" rel="noopener">Ver o site</a></div></div>
<nav class="abas" id="abas" aria-label="Seções do painel" hidden>
 ${botaoAba('resumo', 'Resumo', true)}${botaoAba('jogos', 'Jogos')}${botaoAba('bolao', 'Pessoas')}${botaoAba('cotas', 'Cotas')}${botaoAba('entrega', 'Entrega')}${botaoAba('mais', 'Mais')}
</nav>
<main class="wrap stack conteudo" style="gap:22px;max-width:1080px">
 <form id="fLogin" class="card stack" style="max-width:420px">
  <div><label for="senha">Senha do organizador</label><input id="senha" type="password" autocomplete="current-password" required></div>
  <button type="submit">Entrar</button><p class="note msg" id="msgLogin" role="status"></p>
 </form>
 <div id="painel" class="stack" style="gap:22px" hidden>
  <div class="faixa" id="faixa"></div>
  <div class="faixa alerta" id="alerta" hidden></div>
  <div class="aba stack" data-aba="resumo" style="gap:22px">
  <div class="kpis">
   <div><span class="note">Pessoas</span><b id="kP">0</b><small class="note" id="kPs"></small></div>
   <div><span class="note">Cotas</span><b id="kC">0</b><small class="note" id="kCs"></small></div>
   <div><span class="note">Recebido</span><b id="kR">–</b><small class="note" id="kRs"></small></div>
   <div><span class="note">Falta receber</span><b id="kF">–</b><small class="note" id="kFs"></small></div>
  </div>

  <p class="note" id="difResumo" hidden></p>
  <section class="card stack s" id="asaasBox" hidden>
   <div class="row" style="justify-content:space-between;align-items:center">
    <h3><span class="ponto" id="asaasPonto"></span><span id="asaasTit">Pagamento pelo Asaas</span></h3>
    <button type="button" class="sec sm" id="bConferir">Conferir pagamentos agora</button>
   </div>
   <p class="note" id="asaasTxt"></p>
   <details id="asaasDet">
    <summary class="note" style="cursor:pointer;font-weight:600" id="asaasSum">Ligar o Asaas</summary>
    <form id="fAsaas" class="row" style="padding-top:8px">
     <div style="flex:1;max-width:340px"><label for="asaasEmail">E-mail para o Asaas avisar se a notificação falhar</label><input id="asaasEmail" type="email" autocomplete="email"></div>
     <button type="submit" id="bAsaas">Ativar confirmação automática</button>
    </form>
   </details>
   <p class="note msg" id="msgAsaas" role="status"></p>
  </section>

  <section class="card stack s">
   <div class="row" style="justify-content:space-between;align-items:center"><h3>Últimas pessoas que entraram</h3><button type="button" class="sec sm" id="bUltTodos" hidden>Ver todas</button></div>
   <p class="note" id="ultResumo"></p>
   <ul class="ults" id="ultLista"></ul>
  </section>

  <form class="card stack" id="fSite">
   <div><h3>Meta e prazos que aparecem no site</h3><p class="note" style="margin-top:4px">Tudo opcional. Deixe em branco o que não quiser mostrar.</p></div>
   <div class="campos">
    <div><label for="sValor">Valor previsto por cota (R$)</label><input id="sValor" type="number" min="7" step="0.01" inputmode="decimal" placeholder="ex.: 50"><p class="note" style="margin-top:4px">Usado nas contas da "Meta do grupo".</p></div>
    <div><label for="sFixa">Valor fixo da cota (R$)</label><input id="sFixa" type="number" min="7" step="0.01" inputmode="decimal" placeholder="ex.: 50"><p class="note" style="margin-top:4px">Com valor fixo, todo mundo paga esse valor por cota e o que sobrar depois dos jogos aparece no painel. Em branco, a cota é o custo dos jogos dividido pelas cotas.</p></div>
    <div><label for="sAcerto">Valor de acerto da cota (R$)</label><input id="sAcerto" type="number" min="7" step="0.01" inputmode="decimal" placeholder="em branco = não usar"><p class="note" style="margin-top:4px">Para quando o valor da cota mudou no meio do caminho: é o valor final que cada cota deve ter pago. O painel mostra quanto cobrar de quem pagou menos e quanto devolver a quem pagou mais. Não muda o Pix de quem ainda vai pagar.</p></div>
    <div><label for="sAcMsg">Mensagem do acerto</label><input id="sAcMsg" type="text" maxlength="280" placeholder="ex.: Conseguimos mais 1 jogo! A cota ficou em R$ 51."><p class="note" style="margin-top:4px">Aparece no link de quem tem diferença a pagar e na mensagem de WhatsApp.</p>
     <label style="display:flex;gap:8px;align-items:flex-start;margin-top:10px;font-weight:400"><input type="checkbox" id="sAcCobrar" style="width:auto;margin-top:3px"> <span>Cobrar pelo site a diferença de quem pagou menos (aparece o Pix do complemento no link da pessoa)</span></label>
     <label style="display:flex;gap:8px;align-items:flex-start;margin-top:8px;font-weight:400"><input type="checkbox" id="sAcDev" style="width:auto;margin-top:3px"> <span>Avisar no link de quem pagou mais que há um valor para receber de volta com você</span></label></div>
    <div><b style="font-size:15px">Quem vê os jogos e as cotas</b>
     <label style="display:flex;gap:8px;align-items:flex-start;margin-top:8px;font-weight:400"><input type="checkbox" id="sConta" style="width:auto;margin-top:3px"> <span>Mostrar os números dos jogos, as cotas e a lista de pessoas só para quem tem conta. Visitante vê apenas os totais.</span></label></div>
    <div><label for="sMeta">Meta de cotas</label><input id="sMeta" type="number" min="2" max="100" step="1" inputmode="numeric" placeholder="ex.: 61"><p class="note" style="margin-top:4px">Uma meta só. Não é usada se você escolher "Metas por jogos" ao lado.</p></div>
    <div><label for="sDez">Metas por jogos de</label><select id="sDez"><option value="">Não usar</option><option value="6">6 dezenas</option><option value="7">7 dezenas</option><option value="8">8 dezenas</option><option value="9">9 dezenas</option><option value="10">10 dezenas</option><option value="11">11 dezenas</option><option value="12">12 dezenas</option></select><p class="note" style="margin-top:4px">O site mostra uma meta para cada jogo a mais, com as cotas que faltam e o valor por cota, até encher o bolão.</p></div>
    <div><label for="sFecha">Inscrições até</label><input id="sFecha" type="datetime-local"><p class="note" style="margin-top:4px">Só informa e mostra a contagem. As inscrições encerram quando você escolhe os jogos.</p></div>
    <div><label for="sPagar">Pagamento até</label><input id="sPagar" type="datetime-local"><p class="note" style="margin-top:4px">Aparece com contagem regressiva para quem ainda não pagou.</p></div>
   </div>
   <div class="row"><button type="submit">Salvar meta e prazos</button></div>
   <p class="note msg" id="msgSite" role="status"></p>
  </form>

  </div>
  <section class="aba stack" data-aba="jogos" hidden>
   <div><h2>Fechar as cotas e escolher os jogos</h2>
   <p class="note" style="margin-top:4px;max-width:80ch">Um bolão só: até 10 jogos, todos com a mesma quantidade de dezenas. Ao escolher, as inscrições encerram e cada pessoa passa a ver o Pix com o valor dela. Opções para o total de cotas atual, da maior chance para a menor.</p></div>
   <div class="row"><div style="max-width:180px"><label for="teto">Teto por cota (R$)</label><input id="teto" type="number" min="7" step="1" value="50"></div><p class="note" id="planoAtual" style="flex:1;align-self:center"></p></div>
   <p class="note msg" id="msgPlano" role="status"></p>
   <div class="card scroll" style="padding:6px 14px"><table id="tabOp"><thead><tr><th>Jogos</th><th class="cCusto">Custo</th><th>Por cota</th><th>Chance da sena</th><th></th></tr></thead><tbody></tbody></table></div>
   <div class="row"><button class="sec" id="bReabrir" type="button">Reabrir inscrições (esconde o Pix)</button></div>
  </section>

  <section class="aba stack" data-aba="bolao" hidden>
   <div class="row" style="justify-content:space-between"><h2>Participantes e pagamentos</h2>
    <div class="filtros" role="group" aria-label="Filtrar"><button type="button" class="sec sm" data-f="todos" aria-pressed="true">Todos</button><button type="button" class="sec sm" data-f="pend" aria-pressed="false">Pendentes</button><button type="button" class="sec sm" data-f="pago" aria-pressed="false">Pagos</button><button type="button" class="sec sm" data-f="falta" aria-pressed="false">Falta avisar</button><button type="button" class="sec sm" data-f="dif" aria-pressed="false">Com diferença</button></div></div>
   <p class="note" id="avResumo"></p>
   <input id="busca" type="search" inputmode="search" autocomplete="off" placeholder="Buscar por nome, telefone ou setor" aria-label="Buscar pessoa por nome, telefone ou setor">
   <div class="card" style="padding:6px 14px"><table id="tabPT"><thead><tr><th>Nome</th><th>Cotas e números</th><th>Valor</th><th>Ações</th></tr></thead><tbody id="tabP"></tbody></table></div>
   <p class="note msg" id="msgP" role="status"></p>
   <form id="fM" class="card stack s">
    <b>Incluir alguém</b>
    <p class="note">Use para quem pediu por fora ou para colocar alguém no lugar de quem desistiu. Funciona mesmo com as inscrições encerradas. Depois do prazo de pagamento, só vê o Pix quem você incluir aqui ou liberar na lista acima.</p>
    <div class="row">
     <div style="flex:2;min-width:180px"><label for="mNome">Nome</label><input id="mNome" maxlength="60"></div>
     <div style="flex:1;min-width:160px"><label for="mTel">WhatsApp (opcional)</label><input id="mTel" type="tel"></div>
     <div style="flex:1;min-width:140px"><label for="mSetor">Setor (opcional)</label><select id="mSetor"><option value="">Sem setor</option></select></div>
     <div style="width:100px"><label for="mCotas">Cotas</label><input id="mCotas" type="number" min="1" value="1"></div>
     <button type="submit">Incluir</button>
    </div>
   </form>
  </section>

  <section class="aba stack" data-aba="mais" hidden>
   <h2>Divulgar</h2>
   <p>Mande o link <b id="siteUrl"></b> ou imprima o cartaz com o QR code.</p>
   <div class="row"><button type="button" class="sec" id="bSite">Copiar link do site</button><a class="btn wa" id="waDiv" href="#" target="_blank" rel="noopener">Mandar no WhatsApp</a><a class="btn sec" href="/cartaz" target="_blank" rel="noopener">Abrir cartaz para imprimir</a></div>
  </section>

  <section class="aba stack" data-aba="cotas" hidden>
   <div><h2>Entrega por número da cota</h2><p class="note" style="margin-top:4px" id="ctResumo"></p></div>
   <div class="filtros" role="group" aria-label="Filtrar entregas"><button type="button" class="sec sm" data-fc="todos" aria-pressed="true">Todas</button><button type="button" class="sec sm" data-fc="falta" aria-pressed="false">Falta entregar</button><button type="button" class="sec sm" data-fc="ok" aria-pressed="false">Entregues</button></div>
   <input id="ctBusca" type="search" inputmode="search" autocomplete="off" placeholder="Buscar por nome ou número da cota" aria-label="Buscar por nome ou número da cota">
   <div class="card" style="padding:0 14px;overflow:hidden"><ul class="ctLista" id="ctLista"></ul></div>
   <p class="note msg" id="msgCt" role="status"></p>
   <p class="note" id="ctNota"></p>
  </section>

  <section class="aba stack" data-aba="entrega" hidden>
   <div><h2>Depois do pagamento</h2><p class="note" style="margin-top:4px" id="regTxt"></p></div>
   <div class="stack" id="entCorpo" hidden>
   <div class="card stack">
    <div><h3>1º Números de cada jogo</h3><p class="note" style="margin-top:4px" id="jogosDica"></p></div>
    <div class="filtros" id="jAbas" role="group" aria-label="Escolher o jogo"></div>
    <div class="volante" id="jGrade" role="group" aria-label="Dezenas de 01 a 60"></div>
    <div class="row" style="align-items:center"><b id="jConta" style="flex:1;min-width:150px"></b><button type="button" id="bJogoSalvar">Salvar</button><button type="button" class="sec" id="bJogoLimpar">Limpar</button></div>
    <p class="note msg" id="msgJogos" role="status"></p>
   </div>

   <div class="card stack s">
    <h3>2º Foto das cotas</h3>
    <p class="note">Depois de fazer o bolão na lotérica, anexe a foto de todas as cotas (pode ser uma só). Só quem tem link pessoal vê as fotos. Até 20 fotos.</p>
    <div class="recs" id="recAdm"></div>
    <div class="row"><input type="file" id="recArq" accept="image/*" multiple style="max-width:320px;padding:10px"></div>
    <p class="note msg" id="msgRec" role="status"></p>
   </div>

   <div class="card stack s">
    <h3>3º Avisar que o bolão foi feito</h3>
    <p class="note" id="regAjuda"></p>
    <div class="row"><button type="button" id="bReg">Marcar que o bolão foi feito na lotérica</button></div>
    <p class="note msg" id="msgReg" role="status"></p>
   </div>

   <div class="card stack" id="entregas" hidden>
    <div><h3>4º Entrega das cotas, por setor</h3><p class="note" style="margin-top:4px">Toque na pessoa e confirme quando entregar o recibo. Quando todos de um setor receberem, o setor fecha. Só aparece quem está como pago. <b id="entResumo"></b></p></div>
    <div class="duas" id="entLista"></div>
    <p class="note msg" id="msgEnt" role="status"></p>
   </div>
   </div>
  </section>

  <form class="aba stack" data-aba="mais" id="fSorteio" hidden>
   <div><h2>Resultado do sorteio</h2><p class="note" style="margin-top:4px;max-width:80ch">Depois do sorteio, coloque as 6 dezenas sorteadas. O site mostra os acertos de cada jogo. Se o bolão ganhou, informe o total recebido e o site calcula quanto cabe a cada cota.</p></div>
   <div class="card stack s">
    <div class="row">
     <div style="flex:2;min-width:220px"><label for="rDez">Dezenas sorteadas</label><input id="rDez" inputmode="numeric" placeholder="05 12 23 34 45 56"></div>
     <div style="flex:1;min-width:180px"><label for="rPremio">Prêmio total do bolão (R$)</label><input id="rPremio" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0 se não ganhou"></div>
     <button type="submit">Publicar resultado</button><button type="button" class="sec" id="bSemRes">Apagar resultado</button>
    </div>
    <p class="note msg" id="msgSorteio" role="status"></p>
   </div>
  </form>
 </div>
</main>
<script>
{
var ABAS=['resumo','jogos','bolao','cotas','entrega','mais'];
${cfgJs(c)}
var PRECO=CFG.precoAposta;
${COMUM_JS}
var senha='';try{senha=sessionStorage.getItem('bolaoSenha')||''}catch(e){}
var busca='',ctBusca='',ctFiltro='todos',ultTodos=false,d=null,conf={},confD={},confOp=null,confE=null,filtro='todos',cheio=false,fotos={},recKey=null,jAtual=0,jRasc={},jPlano='';
function opcoes(C,teto,fixa){var out=[];if(C<2)return out;for(var dz=6;dz<=15;dz++)for(var q=1;q<=10;q++){var custo=q*comb(dz,6)*PRECO,vc=fixa||Math.ceil(custo*100/C-1e-9)/100;if(fixa?custo>fixa*C+0.001:(vc<7||vc>teto+0.99))continue;out.push({dezenas:dz,jogos:q,custo:custo,vc:vc,chance:50063860/(q*comb(dz,6))})}out.sort(function(a,b){return a.chance-b.chance||a.vc-b.vc});return out.slice(0,15)}
// Avisos pelo WhatsApp: a mensagem muda conforme a situação da pessoa e a etapa do bolão. O que já foi enviado fica marcado neste aparelho.
var avis={};try{avis=JSON.parse(localStorage.getItem('bolaoAvisos')||'{}')||{}}catch(e){}
function chaveAv(p){var st=(d&&d.site)||{};if(!d||d.fase!=='pagamento')return 'link';if(!p.pago)return 'pend';if(st.acertoCobrar&&difDe(p)>0.004)return 'compl';if(st.acertoDevolver&&difDe(p)<-0.004)return 'devol';return st.registradoEm?'feito':(st.jogos||[]).filter(Boolean).length>=d.plano.jogos?'numeros':'pago'}
function avisado(p){var a=avis[p.id];return a&&a.k===chaveAv(p)?a.em:0}
function textoAv(p){
 var st=d.site||{},link=d.siteUrl+'/p/'+p.token,oi='Oi, '+p.nome.split(' ')[0]+'! ',k=chaveAv(p),qt=pl(p.cotas,'cota','cotas');
 var cot=p.numeros&&p.numeros.length?(p.numeros.length>1?'Suas cotas são as nº '+nums(p.numeros)+'. ':'Sua cota é a nº '+p.numeros[0]+'. '):'';
 if(k==='link')return oi+'Seu link do '+CFG.titulo+': '+link;
 if(k==='pend'){
  if(d.pagamentoFechado&&!p.manual&&!p.pix_liberado)return oi+'O prazo de pagamento do '+CFG.titulo+' terminou e o seu Pix não foi confirmado. Se ainda quiser participar, fale comigo.';
  return oi+'Falta o seu Pix do '+CFG.titulo+': '+qt+' = '+brl(p.valor)+' ('+desc(d.plano)+').'+(st.pagarAte&&Date.now()<st.pagarAte?' O pagamento vai até '+dh(st.pagarAte)+'.':'')+' Pague pelo seu link: '+link}
 if(k==='compl')return oi+(st.acertoMsg?st.acertoMsg+' ':'A cota do '+CFG.titulo+' ficou em '+brl(st.cotaAcerto)+'. ')+'Você pagou '+brl(p.pagoValor)+'; falta '+brl(difDe(p))+'. Pague o complemento pelo seu link: '+link;
 if(k==='devol')return oi+'A cota do '+CFG.titulo+' ficou em '+brl(st.cotaAcerto)+' e você pagou '+brl(p.pagoValor)+'. Você tem '+brl(-difDe(p))+' para receber de volta. Me chame aqui para combinarmos a devolução.';
 if(k==='pago')return oi+'Parabéns, seu pagamento do '+CFG.titulo+' está confirmado ('+qt+'). '+cot+'Assim que eu escolher os números dos jogos eu aviso, e aviso de novo quando registrar o bolão na lotérica. Seu link: '+link;
 if(k==='numeros')return oi+'Os números do '+CFG.titulo+' já foram escolhidos. '+cot+'Aviso de novo quando registrar o bolão na lotérica. Veja os jogos no seu link: '+link;
 return oi+'O '+CFG.titulo+' foi registrado na lotérica. '+cot+'Pegue sua cota comigo ou com quem te passou o link. Os jogos e as fotos dos recibos estão aqui: '+link}
function difDe(p){return d&&d.fase==='pagamento'&&p.pago?Math.round((p.acerto-(p.pagoValor||0))*100)/100:0}
function sobraDe(p){return d&&d.fase==='pagamento'&&d.asaas&&d.asaas.ativo&&p.pago&&p.pago_via==='asaas'?Math.max(0,Math.round((p.asaasRecebido-p.acerto)*100)):0}
function A(path,body){var h={'x-senha':senha};return body===undefined?api(path,{headers:h}):post(path,body,h)}
function carrega(){return A('/api/admin/estado').then(function(x){d=x;mostra('fLogin',false);mostra('painel',true);mostra('abas',true);pinta()}).catch(function(e){if(/senha/i.test(e.message)){mostra('fLogin',true);mostra('painel',false);mostra('abas',false);if(senha)aviso('msgLogin',e.message,'erro')}else aviso('msgP',e.message,'erro')})}
function ha(ms){var s=Math.max(0,Math.floor((Date.now()-ms)/1000));if(s<90)return 'agora há pouco';var m=Math.floor(s/60);if(m<60)return 'há '+m+' min';var h=Math.floor(m/60);if(h<24)return 'há '+h+' h';var dd=Math.floor(h/24);return dd===1?'ontem':'há '+dd+' dias'}
function semAc(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'')}
function paraCampo(ms){if(!ms)return '';var t=new Date(ms);return t.getFullYear()+'-'+d2(t.getMonth()+1)+'-'+d2(t.getDate())+'T'+d2(t.getHours())+':'+d2(t.getMinutes())}
function doCampo(v){return v?new Date(v).getTime():null}
function preenche(){
 if(cheio)return;cheio=true;var st=d.site||{};
 $('sValor').value=st.valorPrevisto||'';$('sMeta').value=st.metaCotas||'';$('sFixa').value=st.cotaFixa||'';$('sAcerto').value=st.cotaAcerto||'';$('sAcMsg').value=st.acertoMsg||'';$('sAcCobrar').checked=!!st.acertoCobrar;$('sAcDev').checked=!!st.acertoDevolver;$('sConta').checked=!!st.soConta;$('sDez').value=st.metaDezenas||'';$('sFecha').value=paraCampo(st.fechaEm);$('sPagar').value=paraCampo(st.pagarAte);
 $('rDez').value=st.sorteio?st.sorteio.dezenas.map(d2).join(' '):'';$('rPremio').value=st.sorteio&&st.sorteio.premio?st.sorteio.premio:'';
}
function salvou(id,txt){cheio=false;aviso(id,txt,'bom');return carrega()}
function pinta(){
 var ps=d.participantes,C=ps.reduce(function(s,p){return s+p.cotas},0),pg=d.fase==='pagamento',st=d.site||{};
 var rec=0,fal=0,pagos=0,recAsaas=0;ps.forEach(function(p){var a=p.asaasRecebido||0;recAsaas+=a;if(p.pago){pagos++;rec+=Math.max(p.pagoValor||0,a)}else{rec+=a;fal+=Math.max(0,p.valor-a)}});
 preenche();
 var nomeDe={},trouxe={};ps.forEach(function(p){nomeDe[p.id]=p.nome});ps.forEach(function(p){if(p.indicado_por&&nomeDe[p.indicado_por])trouxe[p.indicado_por]=(trouxe[p.indicado_por]||0)+1});
 function conviteDe(p){return p.indicado_por&&nomeDe[p.indicado_por]?'convite de '+esc(curto(nomeDe[p.indicado_por])):''}
 // últimas pessoas que entraram (a data de entrada é guardada desde a primeira inscrição)
 var ord=ps.slice().sort(function(a,b){return b.criado_em-a.criado_em}),agoraMs=Date.now(),hoje0=new Date();hoje0.setHours(0,0,0,0);
 var deHoje=ord.filter(function(p){return p.criado_em>=hoje0.getTime()}),de24=ord.filter(function(p){return agoraMs-p.criado_em<86400000});
 $('ultResumo').textContent=ord.length?'Hoje: '+pl(deHoje.length,'pessoa','pessoas')+' ('+pl(deHoje.reduce(function(t,p){return t+p.cotas},0),'cota','cotas')+'). Nas últimas 24 horas: '+pl(de24.length,'pessoa','pessoas')+' ('+pl(de24.reduce(function(t,p){return t+p.cotas},0),'cota','cotas')+').':'Ninguém entrou ainda.';
 mostra('bUltTodos',ord.length>8);$('bUltTodos').textContent=ultTodos?'Ver só as últimas':'Ver todas ('+ord.length+')';
 $('ultLista').innerHTML=(ultTodos?ord:ord.slice(0,8)).map(function(p){return '<li><span><b>'+esc(p.nome)+'</b><span class="note" style="display:block">'+pl(p.cotas,'cota','cotas')+' · '+(p.setor?esc(p.setor):'sem setor')+(p.manual?' · incluída por você':'')+(conviteDe(p)?' · '+conviteDe(p):'')+'</span></span><span class="qd"><b>'+ha(p.criado_em)+'</b><span class="note" style="display:block">'+dh(p.criado_em)+'</span></span></li>'}).join('');
 if($('mSetor').options.length<2)$('mSetor').innerHTML=opSetores(d.listaSetores,'','Sem setor');
 var cPagas=0;ps.forEach(function(p){if(p.pago)cPagas+=p.cotas});
 $('kP').textContent=pg?pagos+' de '+ps.length:ps.length;$('kC').textContent=pg?cPagas+' de '+C:C+' / '+d.maxCotas;$('kR').textContent=pg?brl(rec):'–';$('kF').textContent=pg?brl(fal):'–';
 $('kPs').textContent=pg?(pagos===ps.length?'todas pagaram':'pagaram · '+(ps.length===pagos+1?'falta 1 pessoa':'faltam '+(ps.length-pagos)+' pessoas')):'inscritas';
 $('kCs').textContent=pg?(cPagas===C?'todas pagas':'pagas · '+(C-cPagas===1?'falta 1 cota':'faltam '+(C-cPagas)+' cotas')):'de '+d.maxCotas+' possíveis';
 $('kRs').textContent=pg?(rec>0?'o que entrou de verdade: Asaas '+brl(recAsaas)+' · por fora '+brl(rec-recAsaas):'ninguém pagou ainda'):'abre com o pagamento';
 var sobra=pg?Math.round((rec+fal-d.plano.custo)*100)/100:0;
 var aCob=0,nCob=0,aDev=0,nDev=0;ps.forEach(function(p){var df=difDe(p);if(df>0.004){aCob+=df;nCob++}else if(df<-0.004){aDev-=df;nDev++}});
 var ac=pg&&st.cotaAcerto>0?st.cotaAcerto:0,temDif=pg&&(nCob>0||nDev>0),tudo=Math.round(((ac?C*ac-d.plano.custo:sobra+aCob-aDev))*100)/100;
 $('kFs').textContent=pg?'custo dos jogos: '+brl(d.plano.custo)+(sobra>0.004?' · se os pendentes pagarem, sobram '+brl(sobra):sobra<-0.004?' · mesmo se os pendentes pagarem, faltam '+brl(-sobra):' · se os pendentes pagarem, fecha certinho'):'';
 mostra('difResumo',temDif);
 if(temDif)$('difResumo').textContent='Diferenças com a cota '+(ac?'de acerto ':'')+'a '+brl(ac||d.valorCota)+': '+[nCob?'falta cobrar '+brl(aCob)+' de '+(nCob===1?'1 pessoa que pagou menos':nCob+' pessoas que pagaram menos'):'',nDev?'devolver '+brl(aDev)+' a '+(nDev===1?'1 pessoa que pagou mais':nDev+' pessoas que pagaram mais'):''].filter(Boolean).join(' · ')+'. Acertando tudo, '+(tudo>0.004?'sobram '+brl(tudo):tudo<-0.004?'faltam '+brl(-tudo):'fecha certinho')+'.'+(ac&&d.valorCota>ac?' Quem ainda pagar '+brl(d.valorCota)+' por cota entra na lista de devolução.':'')+' Ninguém perde o pago por causa disso. Na aba Pessoas, o filtro "Com diferença" mostra quem são.';
 $('faixa').className='faixa'+(pg?' pg':'');
 $('faixa').textContent=pg?(st.registradoEm?'Bolão feito. ':'Pagamento '+(st.pagarAte&&Date.now()>=st.pagarAte?'encerrado':'aberto')+', inscrições encerradas. ')+pagos+' de '+ps.length+' pagaram. '+desc(d.plano)+', custo '+brl(d.plano.custo)+', '+brl(d.valorCota)+' por cota.':'Inscrições abertas. Quando o grupo fechar, escolha os jogos na aba Jogos: isso encerra as inscrições e libera o Pix.';
 var muda=pg&&d.cotas!==C;mostra('alerta',muda);
 if(muda)$('alerta').textContent='As cotas mudaram depois da escolha dos jogos: eram '+d.cotas+', agora são '+C+'. O total a receber ('+brl(rec+fal)+') não bate com o custo ('+brl(d.plano.custo)+'). Ajuste os participantes para voltar a '+d.cotas+' cotas ou escolha os jogos de novo.';
 $('siteUrl').textContent=d.siteUrl;$('waDiv').href='https://wa.me/?text='+encodeURIComponent(CFG.titulo+'! Entre e escolha suas cotas: '+d.siteUrl);
 var az=d.asaas||{};mostra('asaasBox',!!az.ativo);mostra('bConferir',!!az.conectado);
 $('asaasPonto').className='ponto'+(az.conectado?' on':'');
 $('asaasTit').textContent=az.conectado?'Asaas ligado: o pago é marcado sozinho':'Asaas: falta ligar a confirmação automática';
 var tarTot=0,tarN=0;ps.forEach(function(p){if(p.asaasTarifa>0){tarTot+=p.asaasTarifa;tarN++}});
 $('asaasTxt').textContent=az.conectado?'Cada pessoa recebe um QR Pix do Asaas com o valor exato. Marcar pago à mão continua valendo para quem pagar por fora.'+(tarN?' Tarifas descontadas pelo Asaas até agora: '+brl(tarTot)+' em '+pl(tarN,'pagamento','pagamentos')+'. Esse valor não entra na cota: sai do que você recebe.':''):'A chave do Asaas está cadastrada. Coloque seu e-mail e ative: o painel cadastra o aviso de pagamento (webhook) na sua conta Asaas.';
 $('asaasSum').textContent=az.conectado?'Refazer a ligação com o Asaas':'Ligar o Asaas';$('bAsaas').textContent=az.conectado?'Refazer a ligação':'Ativar confirmação automática';
 if(!az.conectado)$('asaasDet').open=true;
 $('planoAtual').textContent=pg?'Escolhido: '+desc(d.plano)+' · '+brl(d.valorCota)+' por cota.':'Nenhum jogo escolhido. Ninguém vê o Pix ainda.';
 var fixa=st.cotaFixa>0?st.cotaFixa:0,ops=opcoes(C,+$('teto').value||50,fixa),best=ops.length?ops[0].chance:1;
 $('teto').parentNode.hidden=!!fixa;
 $('tabOp').tBodies[0].innerHTML=C<2?'<tr><td colspan="5" class="note">Precisa de pelo menos 2 cotas.</td></tr>':!ops.length?'<tr><td colspan="5" class="note">Nenhuma opção até esse teto. Aumente o teto por cota.</td></tr>':ops.map(function(o,i){var at=pg&&d.plano&&d.plano.dezenas===o.dezenas&&d.plano.jogos===o.jogos&&d.cotas===C,k=o.jogos+'x'+o.dezenas;return '<tr'+(at?' class="esc"':'')+'><td class="cJ">'+desc(o)+'</td><td class="cCusto num">'+brl(o.custo)+'</td><td class="cV num"><b>'+brl(o.vc)+'</b>'+(fixa?'<div class="note" style="font-weight:400">sobra '+brl(C*fixa-o.custo)+'</div>':'')+'</td><td class="cC"><div class="chance num"><i style="width:'+Math.max(4,Math.round(60*best/o.chance))+'px"></i>1 em '+num(Math.round(o.chance))+'</div></td><td class="cB">'+(at?'<span class="pill ok">Escolhido</span>':'<button type="button" class="sm'+(confOp===k?' gold':'')+'" data-op="'+i+'">'+(confOp===k?(pg?'Confirmar troca':'Confirmar e fechar cotas'):'Escolher')+'</button>')+'</td></tr>'}).join('');
 Array.prototype.forEach.call($('tabOp').querySelectorAll('[data-op]'),function(b){b.onclick=function(){
  var o=ops[+b.dataset.op],k=o.jogos+'x'+o.dezenas;
  if(confOp!==k){confOp=k;pinta();aviso('msgPlano',pg?'Trocar os jogos muda o valor de quem ainda não pagou. Quem já pagou continua como pago. Clique de novo para confirmar.':'Ao confirmar, as inscrições encerram e o Pix de '+brl(o.vc)+' por cota aparece para todos. Clique de novo para confirmar.');setTimeout(function(){if(confOp===k){confOp=null;pinta();aviso('msgPlano','')}},8000);return}
  confOp=null;b.disabled=true;A('/api/admin/plano',{dezenas:o.dezenas,jogos:o.jogos}).then(function(){return salvou('msgPlano','Jogos escolhidos. Inscrições encerradas e Pix liberado.')}).catch(function(e){aviso('msgPlano',e.message,'erro');pinta()})}});
 $('bReabrir').disabled=!pg;
 var bq=semAc(busca).trim(),bd=busca.replace(/\\D/g,'');
 var vis=ps.filter(function(p){return (filtro==='falta'?(!!p.telefone&&!avisado(p)):filtro==='dif'?Math.abs(difDe(p))>0.004:(filtro==='todos'||(filtro==='pago')===p.pago))&&(!bq||semAc(p.nome).indexOf(bq)>=0||semAc(p.setor).indexOf(bq)>=0||(bd.length>=3&&String(p.telefone||'').indexOf(bd)>=0))});
 $('tabP').innerHTML=vis.map(function(p){
  var link=d.siteUrl+'/p/'+p.token,tel=p.telefone||'';
  var msg=textoAv(p),av=avisado(p);
  return '<tr><td><b>'+esc(p.nome)+'</b>'+(p.organizador?' <span class="pill org">Organizador</span>':'')+'<div class="note">'+(tel?esc(tel.replace(/^55/,''))+' · ':'')+(p.setor?esc(p.setor):'sem setor')+'</div>'+(conviteDe(p)||trouxe[p.id]||p.acesso_tel_em||(pg&&d.pagamentoFechado&&!p.pago)?'<div class="note">'+[conviteDe(p),trouxe[p.id]?'trouxe '+pl(trouxe[p.id],'pessoa','pessoas'):'',p.acesso_tel_em?'entrou pelo WhatsApp em '+dh(p.acesso_tel_em):'',pg&&d.pagamentoFechado&&!p.pago?(p.manual?'incluída à mão: vê o Pix':p.pix_liberado?'Pix liberado fora do prazo':'prazo encerrado: não vê o Pix'):''].filter(Boolean).join(' · ')+'</div>':'')+'</td><td class="cCotas num">'+pl(p.cotas,'cota','cotas')+(p.numeros&&p.numeros.length?'<div class="note nN">nº '+nums(p.numeros)+'</div>':'')+'</td><td class="cValor num">'+(pg?brl(p.pago?p.pagoValor:p.valor)+' <span class="pill '+(p.pago?(p.pago_via==='asaas'?'ok">Pago (Asaas)':'ok">Pago'):'pend">Pendente')+'</span>'+(p.asaasRecebido>0&&Math.abs(p.asaasRecebido-(p.pago?p.pagoValor:p.valor))>0.004?'<div class="note">Asaas recebeu '+brl(p.asaasRecebido)+'</div>':'')+(p.asaasEstornado>0?'<div class="note">devolvido pelo Asaas: '+brl(p.asaasEstornado)+'</div>':'')+(difDe(p)>0.004?'<div class="note"><b>falta cobrar '+brl(difDe(p))+'</b></div>':difDe(p)<-0.004?'<div class="note"><b>devolver '+brl(-difDe(p))+'</b></div>':'')+(p.asaasTarifa>0?'<div class="note">tarifa do Asaas: '+brl(p.asaasTarifa)+'</div>':''):'<span class="note">a definir</span>')+'</td><td class="cAcoes"><div class="acoes">'+
   (tel?'<a class="btn '+(av?'sec':'wa')+' sm" data-av="'+esc(p.id)+'" target="_blank" rel="noopener" href="https://wa.me/'+esc(tel)+'?text='+encodeURIComponent(msg)+'">'+(av?'Avisado '+dh(av)+' ✓':pg&&!p.pago?'Cobrar no WhatsApp':chaveAv(p)==='compl'?'Cobrar complemento':pg?'Avisar no WhatsApp':'WhatsApp')+'</a>':'')+
   '<button type="button" class="sec sm" data-cp="'+esc(p.id)+'">Copiar link</button>'+
   (p.comp_em?'<button type="button" class="sec sm" data-cv="'+esc(p.id)+'">Ver comprovante</button>':'')+
   (String(p.recibo_asaas||'').indexOf('https://')===0?'<a class="btn sec sm" target="_blank" rel="noopener" href="'+esc(p.recibo_asaas)+'">Recibo do Asaas</a>':'')+
   (pg?'<button type="button" class="sm'+(p.pago?' sec':'')+'" data-pg="'+esc(p.id)+'">'+(p.pago?'Desmarcar pago':'Marcar pago')+'</button>':'')+
   (sobraDe(p)>0?'<button type="button" class="sm '+(confD[p.id]?'gold':'sec')+'" data-dv="'+esc(p.id)+'">'+(confD[p.id]?'Confirmar: devolver '+brl(sobraDe(p)/100):'Devolver '+brl(sobraDe(p)/100))+'</button>':'')+
   (pg&&d.pagamentoFechado&&!p.pago&&!p.manual?'<button type="button" class="sm '+(p.pix_liberado?'sec':'gold')+'" data-lb="'+esc(p.id)+'">'+(p.pix_liberado?'Bloquear Pix':'Liberar Pix')+'</button>':'')+
   '<button type="button" class="sec sm" data-ct="'+esc(p.id)+'">Cotas</button>'+
   '<button type="button" class="sec sm" data-tl="'+esc(p.id)+'">Telefone</button>'+
   '<select class="sm" aria-label="Setor de '+esc(p.nome)+'" data-st="'+esc(p.id)+'">'+opSetores(d.listaSetores,p.setor||'','Sem setor')+'</select>'+
   '<button type="button" class="sm '+(conf[p.id]?'gold':'sec')+'" data-rm="'+esc(p.id)+'">'+(conf[p.id]?'Confirmar remoção':'Remover')+'</button></div></td></tr>'}).join('')||'<tr><td colspan="4" class="note">'+(bq?'Ninguém encontrado para "'+esc(busca.trim())+'".':ps.length?'Ninguém neste filtro.':'Ninguém ainda. Divulgue o link na aba Mais.')+'</td></tr>';
 function por(id){return ps.filter(function(p){return p.id===id})[0]}
 function each(raiz,sel,fn){Array.prototype.forEach.call($(raiz).querySelectorAll(sel),function(b){b.onclick=function(){fn(b,por(b.getAttribute(sel.slice(1,-1))))}})}
 function falha(e){aviso('msgP',e.message,'erro');carrega()}
 Array.prototype.forEach.call($('tabP').querySelectorAll('a[data-av]'),function(a){a.addEventListener('click',function(){var p=por(a.getAttribute('data-av'));avis[p.id]={k:chaveAv(p),em:Date.now()};try{localStorage.setItem('bolaoAvisos',JSON.stringify(avis))}catch(e){}setTimeout(pinta,800)})});
 var comTel=ps.filter(function(p){return !!p.telefone}),jaAv=comTel.filter(function(p){return avisado(p)}).length;
 $('avResumo').textContent=ps.length?'Avisos desta etapa pelo WhatsApp: '+jaAv+' de '+comTel.length+' enviados neste aparelho.'+(ps.length>comTel.length?' '+pl(ps.length-comTel.length,'pessoa','pessoas')+' sem WhatsApp no cadastro.':'')+' O filtro "Falta avisar" mostra só quem ainda não recebeu.':'';
 each('tabP','[data-cp]',function(b,p){copiar(d.siteUrl+'/p/'+p.token,b,'Copiar link')});
 each('tabP','[data-pg]',function(b,p){var c;if(!p.pago){var n=window.prompt('Quanto '+p.nome+' pagou, em reais?'+(p.asaasRecebido>0?' (total, contando '+brl(p.asaasRecebido)+' que entrou pelo Asaas)':''),String(p.valor).replace('.',','));if(n===null)return;n=String(n).replace(/[^0-9,.]/g,'');if(n.indexOf(',')>=0)n=n.split('.').join('').replace(',','.');c=Math.round(parseFloat(n)*100);if(!(c>=0)){aviso('msgP','Valor inválido. Use só números, por exemplo 53 ou 53,50.','erro');return}}b.disabled=true;A('/api/admin/pago',{id:p.id,pago:!p.pago,centavos:c}).then(carrega).catch(falha)});
 each('tabP','[data-dv]',function(b,p){var c=sobraDe(p);if(!confD[p.id]){confD[p.id]=1;pinta();setTimeout(function(){delete confD[p.id];pinta()},5000);return}delete confD[p.id];b.disabled=true;b.textContent='Devolvendo…';A('/api/admin/devolver',{id:p.id,centavos:c}).then(function(r){aviso('msgP',r.situacao&&r.situacao.indexOf('AWAITING')===0?'Devolução de '+brl(c/100)+' para '+p.nome+' pedida. Falta autorizar no aplicativo do Asaas.':'Devolução de '+brl(c/100)+' para '+p.nome+' pedida ao Asaas. O Pix volta para a conta de quem pagou.','bom');return carrega()}).catch(falha)});
  each('tabP','[data-lb]',function(b,p){b.disabled=true;A('/api/admin/liberar',{id:p.id,liberar:!p.pix_liberado}).then(function(){aviso('msgP',p.pix_liberado?p.nome+' não vê mais o Pix.':'Pix liberado para '+p.nome+'. Mande o link para a pessoa pagar.','bom');return carrega()}).catch(falha)});
 each('tabP','[data-tl]',function(b,p){var n=window.prompt('WhatsApp de '+p.nome+', com DDD (deixe vazio para tirar):',zap(p.telefone||''));if(n===null)return;A('/api/admin/telefone',{id:p.id,telefone:n}).then(function(){aviso('msgP','Telefone de '+p.nome+' atualizado.','bom');return carrega()}).catch(falha)});
 each('tabP','[data-ct]',function(b,p){var n=window.prompt('Cotas de '+p.nome+':',p.cotas);if(!n)return;A('/api/admin/cotas',{id:p.id,cotas:+n}).then(carrega).catch(falha)});
 Array.prototype.forEach.call($('tabP').querySelectorAll('select[data-st]'),function(b){b.onchange=function(){var p=por(b.getAttribute('data-st'));b.disabled=true;A('/api/admin/setor',{id:p.id,setor:b.value}).then(function(){aviso('msgP',b.value?p.nome+' agora é do setor '+b.value+'.':p.nome+' ficou sem setor.','bom');return carrega()}).catch(falha)}});
 each('tabP','[data-rm]',function(b,p){if(!conf[p.id]){conf[p.id]=1;pinta();setTimeout(function(){delete conf[p.id];pinta()},4000);return}delete conf[p.id];A('/api/admin/remover',{id:p.id}).then(carrega).catch(falha)});
 each('tabP','[data-cv]',function(b,p){fetch('/api/admin/comprovante/'+p.id,{headers:{'x-senha':senha}}).then(function(r){if(!r.ok)throw new Error('Não achei o comprovante.');return r.blob()}).then(function(bl){var u=URL.createObjectURL(bl);var w=window.open(u,'_blank');if(!w)location.href=u}).catch(function(e){aviso('msgP',e.message,'erro')})});
 // aba Cotas: lista em ordem de número da cota, para marcar a entrega uma a uma
 var comN=ps.filter(function(p){return p.pago&&p.numeros&&p.numeros.length}).sort(function(a,b){return a.numeros[0]-b.numeros[0]});
 var ctEnt=comN.filter(function(p){return p.entregue_em}),ctQ=semAc(ctBusca).trim(),ctDig=/^[0-9]+$/.test(ctQ)?+ctQ:null;
 var ctVis=comN.filter(function(p){return (ctFiltro==='todos'||(ctFiltro==='ok')===!!p.entregue_em)&&(!ctQ||(ctDig!==null?p.numeros.indexOf(ctDig)>=0:semAc(p.nome).indexOf(ctQ)>=0))});
 var cotasDe=function(l){return l.reduce(function(t,p){return t+p.numeros.length},0)};
 $('ctResumo').textContent=!pg?'Aparece depois que você escolher os jogos e as pessoas começarem a pagar: cada cota paga ganha um número.':comN.length?'Entregues: '+cotasDe(ctEnt)+' de '+cotasDe(comN)+' cotas ('+ctEnt.length+' de '+pl(comN.length,'pessoa','pessoas')+'). Toque em "Entregue" ao entregar; dá para desfazer.'+(st.registradoEm?'':' O bolão ainda não está marcado como feito na aba Entrega.'):'Ninguém pagou ainda, então nenhuma cota tem número.';
 $('ctLista').innerHTML=ctVis.map(function(p){
  var ns=p.numeros,rot=ns.length===1?String(ns[0]):(ns[ns.length-1]-ns[0]===ns.length-1?ns[0]+'–'+ns[ns.length-1]:nums(ns));
  return '<li'+(p.entregue_em?' class="ctOk"':'')+'><span class="ctN"><small>'+(ns.length>1?'Cotas':'Cota')+'</small>'+rot+'</span><span class="ctQ"><b>'+esc(p.nome)+'</b><span class="note">'+(p.entregue_em?'entregue em '+dh(p.entregue_em):(p.setor?esc(p.setor):'sem setor')+(conviteDe(p)?' · '+conviteDe(p):''))+'</span></span>'+(p.entregue_em?'<button type="button" class="sec sm" data-cd="'+esc(p.id)+'">Desfazer</button>':'<button type="button" class="sm" data-ce="'+esc(p.id)+'">Entregue</button>')+'</li>'}).join('')||'<li><span class="note">'+(ctQ?'Nada encontrado para "'+esc(ctBusca.trim())+'".':comN.length?'Ninguém neste filtro.':'Nenhuma cota numerada ainda.')+'</span></li>';
 var semN=ps.length-comN.length;$('ctNota').textContent=pg&&semN>0?(semN===1?'1 pessoa ainda não pagou e não tem':semN+' pessoas ainda não pagaram e não têm')+' cota numerada: aparecem aqui quando pagarem.':'';
 function ctMarca(b,p,sim){b.disabled=true;p.entregue_em=sim?Date.now():null;pinta();A('/api/admin/entrega',{id:p.id,entregue:sim}).then(function(){aviso('msgCt',sim?'Entrega para '+p.nome+' registrada.':'Entrega para '+p.nome+' desfeita.','bom');return carrega()}).catch(function(e){aviso('msgCt',e.message,'erro');carrega()})}
 each('ctLista','[data-ce]',function(b,p){ctMarca(b,p,true)});
 each('ctLista','[data-cd]',function(b,p){ctMarca(b,p,false)});
 // bolão feito e entrega dos recibos
 var reg=!!st.registradoEm;
 $('bReg').disabled=!pg;$('bReg').className=reg?'sec':'gold';$('bReg').textContent=reg?'Desfazer: o bolão ainda não foi feito':'Marcar que o bolão foi feito na lotérica';
 var jOk=pg?((st.jogos||[]).filter(Boolean).length>=d.plano.jogos):false,pzFim=pg&&st.pagarAte&&Date.now()>=st.pagarAte;
 $('regTxt').textContent=!pg?'Esta aba é para depois que você fechar as cotas e escolher os jogos (aba Jogos). Aí aparecem aqui, na ordem: os números de cada jogo, a foto das cotas, o aviso de bolão feito e a entrega por setor.':reg?'Bolão feito em '+dh(st.registradoEm)+'. O site avisa cada pessoa para pegar a cota com você ou com quem passou o link para ela. Agora é só entregar.':jOk?'Números escolhidos: o site já mostra os jogos e avisa que você vai registrar o bolão. Depois de registrar, anexe a foto das cotas e marque que o bolão foi feito.':pzFim?'O prazo de pagamento terminou: o site avisa que você vai escolher os números. Escolha os números de cada jogo abaixo.':'Enquanto o pagamento está aberto, o site mostra a contagem até o prazo. Quando ele terminar, escolha aqui os números de cada jogo.';
 $('regAjuda').textContent=reg?'Marcado em '+dh(st.registradoEm)+'.':'Ao marcar, o site troca o aviso para "O bolão foi feito: pegue sua cota com o organizador ou com a pessoa que te passou o link" e libera a entrega abaixo.';
 mostra('entregas',reg);
 if(reg){
  var pg2=ps.filter(function(p){return p.pago}),grupos={},feitas=0;
  pg2.forEach(function(p){var k=p.setor||'';(grupos[k]=grupos[k]||[]).push(p);if(p.entregue_em)feitas++});
  function fech(k){return grupos[k].every(function(p){return p.entregue_em})}
  var ks=Object.keys(grupos).sort(function(a,b){return (fech(a)-fech(b))||((a==='')-(b===''))||a.localeCompare(b,'pt-BR')});
  $('entResumo').textContent=pg2.length?'Entregues: '+feitas+' de '+pg2.length+'.':'Ninguém pagou ainda.';
  $('entLista').innerHTML=ks.map(function(k){
   var g=grupos[k].slice().sort(function(a,b){return (!!a.entregue_em-!!b.entregue_em)||a.nome.localeCompare(b.nome,'pt-BR')}),en=g.filter(function(p){return p.entregue_em}).length,ok=en===g.length;
   return '<div class="setorB'+(ok?' fech':'')+'"><div class="setorH"><b>'+esc(k||'Sem setor')+'</b><span class="pill '+(ok?'ok">Setor fechado':'pend">'+en+' de '+g.length+' entregues')+'</span></div><ul class="ents">'+g.map(function(p){
    var ns=p.numeros||[],rot=(ns.length?(ns.length>1?'cotas nº ':'cota nº ')+nums(ns):pl(p.cotas,'cota','cotas'))+(conviteDe(p)?' · '+conviteDe(p):'');
    if(p.entregue_em)return '<li class="entOk"><span><b>'+esc(p.nome)+'</b><span class="note" style="display:block">'+rot+' · entregue em '+dh(p.entregue_em)+'</span></span><button type="button" class="sec sm" data-de="'+esc(p.id)+'">Desfazer</button></li>';
    var c=confE===p.id,q=ns.length?(ns.length>1?'as cotas nº '+lista(ns):'a cota nº '+ns[0]):pl(p.cotas,'cota','cotas');
    return '<li><button type="button" class="ent full '+(c?'gold':'sec')+'" data-en="'+esc(p.id)+'">'+(c?'<span>Confirmar que entregou '+q+' para '+esc(p.nome)+'</span>':'<span><b>'+esc(p.nome)+'</b></span><span class="note">'+rot+'</span>')+'</button></li>'}).join('')+'</ul></div>'}).join('');
  each('entLista','[data-en]',function(b,p){if(confE!==p.id){confE=p.id;pinta();setTimeout(function(){if(confE===p.id){confE=null;pinta()}},8000);return}confE=null;b.disabled=true;A('/api/admin/entrega',{id:p.id,entregue:true}).then(function(){aviso('msgEnt','Entrega para '+p.nome+' registrada.','bom');return carrega()}).catch(function(e){aviso('msgEnt',e.message,'erro');carrega()})});
  each('entLista','[data-de]',function(b,p){b.disabled=true;A('/api/admin/entrega',{id:p.id,entregue:false}).then(function(){aviso('msgEnt','Entrega para '+p.nome+' desfeita.','bom');return carrega()}).catch(function(e){aviso('msgEnt',e.message,'erro');carrega()})});
 }
 mostra('entCorpo',pg);
 if(pg)pintaJogos();
 // fotos dos recibos
 var rs=d.recibos||[],k=rs.join(',');
 if(k!==recKey){recKey=k;$('recAdm').innerHTML=rs.map(function(id){return '<div class="rc"><img alt="Recibo" id="rc'+id+'"><button type="button" class="sec" data-rr="'+id+'">Apagar</button></div>'}).join('');
  rs.forEach(function(id){if(fotos[id]){$('rc'+id).src=fotos[id];return}fetch('/api/admin/recibo/'+id,{headers:{'x-senha':senha}}).then(function(r){return r.blob()}).then(function(bl){fotos[id]=URL.createObjectURL(bl);var im=$('rc'+id);if(im)im.src=fotos[id]}).catch(function(){})});
  Array.prototype.forEach.call($('recAdm').querySelectorAll('[data-rr]'),function(b){b.onclick=function(){b.disabled=true;A('/api/admin/recibo/remover',{id:b.dataset.rr}).then(function(){aviso('msgRec','Foto apagada.','bom');return carrega()}).catch(function(e){aviso('msgRec',e.message,'erro')})}});
 }
}
// volante: um jogo por vez, tocando nas dezenas
function salvoJ(i){return ((d.site||{}).jogos||[])[i]||null}
function rascJ(i){if(!jRasc[i])jRasc[i]=(salvoJ(i)||[]).slice();return jRasc[i]}
function igualJ(a,b){return a.length===(b||[]).length&&a.every(function(n){return (b||[]).indexOf(n)>=0})}
function pintaJogos(){
 var Q=d.plano.jogos,D=d.plano.dezenas,k=Q+'x'+D;
 if(jPlano!==k){jPlano=k;jRasc={};jAtual=0}
 if(jAtual>=Q)jAtual=0;
 var feitos=0;for(var i=0;i<Q;i++)if(salvoJ(i))feitos++;
 $('jogosDica').textContent='O bolão tem '+desc(d.plano)+'. Escolha o jogo, toque nas '+D+' dezenas e salve. '+(feitos===Q?'Todos os jogos estão salvos.':feitos+' de '+Q+' salvos.')+' Os números aparecem no site para todos e entram no comprovante de cada um.';
 var h='';for(i=0;i<Q;i++){var s=salvoJ(i),mud=jRasc[i]&&!igualJ(jRasc[i],s);h+='<button type="button" class="sec sm" data-j="'+i+'" aria-pressed="'+(i===jAtual)+'">Jogo '+(i+1)+(mud?' <span class="feito">(não salvo)</span>':s?' <span class="feito">✓</span>':'')+'</button>'}
 $('jAbas').innerHTML=h;
 Array.prototype.forEach.call($('jAbas').querySelectorAll('[data-j]'),function(b){b.onclick=function(){jAtual=+b.getAttribute('data-j');aviso('msgJogos','');pintaJogos()}});
 var sel=rascJ(jAtual),g='';
 for(var n=1;n<=60;n++){var on=sel.indexOf(n)>=0;g+='<button type="button" data-n="'+n+'" aria-pressed="'+on+'"'+(!on&&sel.length>=D?' disabled':'')+'>'+d2(n)+'</button>'}
 $('jGrade').innerHTML=g;
 Array.prototype.forEach.call($('jGrade').querySelectorAll('[data-n]'),function(b){b.onclick=function(){var v=+b.getAttribute('data-n'),r=rascJ(jAtual),p=r.indexOf(v);if(p>=0)r.splice(p,1);else if(r.length<D)r.push(v);pintaJogos()}});
 var ord=sel.slice().sort(function(a,b){return a-b});
 $('jConta').textContent='Jogo '+(jAtual+1)+': '+sel.length+' de '+D+(sel.length?' · '+ord.map(d2).join(' '):'');
 $('bJogoSalvar').textContent='Salvar o jogo '+(jAtual+1);$('bJogoSalvar').disabled=sel.length!==D||igualJ(sel,salvoJ(jAtual));
 $('bJogoLimpar').disabled=!sel.length&&!salvoJ(jAtual);
}
$('bJogoSalvar').onclick=function(){
 var i=jAtual,dz=rascJ(i).slice();$('bJogoSalvar').disabled=true;
 A('/api/admin/jogo',{i:i,dezenas:dz}).then(function(){delete jRasc[i];return carrega()}).then(function(){
  var Q=d.plano.jogos,prox=-1;for(var k=1;k<=Q;k++){var c=(i+k)%Q;if(!salvoJ(c)){prox=c;break}}
  aviso('msgJogos','Jogo '+(i+1)+' salvo.'+(prox<0?' Todos os jogos estão salvos.':' Agora o jogo '+(prox+1)+'.'),'bom');
  if(prox>=0){jAtual=prox;pintaJogos()}
 }).catch(function(err){aviso('msgJogos',err.message,'erro');pintaJogos()});
};
$('bJogoLimpar').onclick=function(){
 var i=jAtual;
 if(!salvoJ(i)){jRasc[i]=[];aviso('msgJogos','');pintaJogos();return}
 A('/api/admin/jogo',{i:i,dezenas:[]}).then(function(){jRasc[i]=[];return carrega()}).then(function(){aviso('msgJogos','Jogo '+(i+1)+' apagado do site.','bom')}).catch(function(err){aviso('msgJogos',err.message,'erro')});
};
$('ctBusca').addEventListener('input',function(){ctBusca=this.value;if(d)pinta()});
Array.prototype.forEach.call(document.querySelectorAll('[data-fc]'),function(b){b.onclick=function(){ctFiltro=b.dataset.fc;Array.prototype.forEach.call(document.querySelectorAll('[data-fc]'),function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});if(d)pinta()}});
Array.prototype.forEach.call(document.querySelectorAll('[data-f]'),function(b){b.onclick=function(){filtro=b.dataset.f;Array.prototype.forEach.call(document.querySelectorAll('[data-f]'),function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});if(d)pinta()}});
$('teto').addEventListener('input',function(){if(d)pinta()});
$('bReabrir').onclick=function(){A('/api/admin/reabrir',{}).then(function(){aviso('msgPlano','Inscrições reabertas. O Pix ficou escondido até você escolher os jogos de novo.','bom');return carrega()}).catch(function(e){aviso('msgPlano',e.message,'erro')})};
$('busca').addEventListener('input',function(){busca=$('busca').value;if(d)pinta()});
$('bUltTodos').onclick=function(){ultTodos=!ultTodos;if(d)pinta()};
$('bSite').onclick=function(){copiar(d.siteUrl,$('bSite'),'Copiar link do site')};
$('fAsaas').addEventListener('submit',function(e){e.preventDefault();$('bAsaas').disabled=true;aviso('msgAsaas','Ligando…');A('/api/admin/asaas/conectar',{email:$('asaasEmail').value}).then(function(){aviso('msgAsaas','Pronto, confirmação automática ligada.','bom');$('asaasDet').open=false;return carrega()}).catch(function(err){aviso('msgAsaas',err.message,'erro')}).finally(function(){$('bAsaas').disabled=false})});
$('bConferir').onclick=function(){aviso('msgAsaas','Conferindo…');A('/api/admin/asaas/conferir',{}).then(function(r){aviso('msgAsaas',r.novos?r.novos+' pagamento(s) atualizado(s).':'Nada novo no Asaas.','bom');return carrega()}).catch(function(err){aviso('msgAsaas',err.message,'erro')})};
$('fSite').addEventListener('submit',function(e){e.preventDefault();A('/api/admin/site',{valorPrevisto:$('sValor').value===''?null:+$('sValor').value,metaCotas:$('sMeta').value===''?null:+$('sMeta').value,cotaFixa:$('sFixa').value===''?null:+$('sFixa').value,cotaAcerto:$('sAcerto').value===''?null:+$('sAcerto').value,acertoMsg:$('sAcMsg').value,acertoCobrar:$('sAcCobrar').checked,acertoDevolver:$('sAcDev').checked,soConta:$('sConta').checked,metaDezenas:$('sDez').value===''?null:+$('sDez').value,fechaEm:doCampo($('sFecha').value),pagarAte:doCampo($('sPagar').value)}).then(function(){return salvou('msgSite','Salvo. Já aparece no site.')}).catch(function(err){aviso('msgSite',err.message,'erro')})});
$('bReg').onclick=function(){var feito=!(d.site&&d.site.registradoEm);A('/api/admin/registrado',{feito:feito}).then(function(){aviso('msgReg',feito?'Marcado. O site já avisa todo mundo para retirar o recibo.':'Desmarcado. O aviso saiu do site.','bom');return carrega()}).catch(function(err){aviso('msgReg',err.message,'erro')})};
$('recArq').addEventListener('change',function(){
 var fs=Array.prototype.slice.call($('recArq').files),i=0;if(!fs.length)return;
 function prox(){if(i>=fs.length){$('recArq').value='';aviso('msgRec',pl(fs.length,'foto enviada','fotos enviadas')+'.'+(d.site&&d.site.registradoEm?'':' Quando o bolão estiver feito, marque no passo 3.'),'bom');return carrega()}
  aviso('msgRec','Enviando foto '+(i+1)+' de '+fs.length+'…');
  return reduz(fs[i]).then(function(b){var tipo=b.type||fs[i].type;if(b.size>1500000)throw new Error('Foto grande demais (máx. 1,5 MB).');return api('/api/admin/recibo',{method:'POST',headers:{'x-senha':senha,'content-type':tipo},body:b})}).then(function(){i++;return prox()});}
 prox().catch(function(err){$('recArq').value='';aviso('msgRec',err.message,'erro');carrega()});
});
$('fSorteio').addEventListener('submit',function(e){e.preventDefault();if(!$('rDez').value.trim()){aviso('msgSorteio','Coloque as 6 dezenas sorteadas.','erro');return}A('/api/admin/sorteio',{dezenas:$('rDez').value,premio:$('rPremio').value===''?null:+$('rPremio').value}).then(function(){return salvou('msgSorteio','Resultado publicado no site.')}).catch(function(err){aviso('msgSorteio',err.message,'erro')})});
$('bSemRes').onclick=function(){A('/api/admin/sorteio',{dezenas:''}).then(function(){return salvou('msgSorteio','Resultado apagado do site.')}).catch(function(err){aviso('msgSorteio',err.message,'erro')})};
$('fLogin').addEventListener('submit',function(e){e.preventDefault();senha=$('senha').value;try{sessionStorage.setItem('bolaoSenha',senha)}catch(x){}aviso('msgLogin','Entrando…');carrega()});
$('fM').addEventListener('submit',function(e){e.preventDefault();A('/api/admin/incluir',{nome:$('mNome').value,telefone:$('mTel').value,setor:$('mSetor').value,cotas:+$('mCotas').value}).then(function(){$('mNome').value='';$('mTel').value='';$('mSetor').value='';$('mCotas').value=1;aviso('msgP','Incluído.','bom');carrega()}).catch(function(err){aviso('msgP',err.message,'erro')})});
ligaAbas();
if(senha)carrega();
setInterval(function(){if(d&&!document.hidden&&!confOp&&!confE&&(document.activeElement||{}).tagName!=='SELECT')carrega()},30000);
}
</script>
</body></html>`;
}

export function paginaCartaz(siteUrl, cfg) {
  const c = comCfg(cfg);
  const url = String(siteUrl).replace(/[<>"']/g, '');
  return HEAD('Cartaz do bolão') + `<body style="background:var(--card)">
<style>
.poster{max-width:720px;margin:0 auto;padding:36px 24px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:18px}
.poster .eyebrow{font-weight:700;color:var(--brandInk);font-size:18px}
.poster h1{font-size:clamp(44px,9vw,72px);font-weight:800;color:var(--brandInk);line-height:1}
.poster .qr{width:100%;max-width:380px;border:8px solid var(--gold);border-radius:24px;padding:16px}
.poster p{font-size:20px;max-width:26ch}
.poster .url{font-family:var(--display);font-weight:800;font-size:clamp(20px,4.6vw,30px);word-break:break-all}
@media print{.noprint{display:none}:root{color-scheme:light}body{background:#fff!important;color:#000}}
</style>
<div class="poster">
 ${c.premioTxt || c.sorteioTxt ? `<p class="eyebrow">${[c.premioTxt ? `Prêmio estimado de ${h(c.premioTxt)}` : '', c.sorteioTxt ? `sorteio em ${h(c.sorteioTxt)}` : ''].filter(Boolean).join(' · ')}</p>` : ''}
 <h1>${h(c.titulo)}</h1>
 <div class="qr" id="q"></div>
 <p><b>Aponte a câmera do celular</b> para entrar no bolão e escolher suas cotas.</p>
 <div class="url">${url.replace(/^https?:\/\//, '')}</div>
 <div class="noprint"><button type="button" onclick="window.print()">Imprimir</button></div>
</div>
<script>
{
${COMUM_JS}
qr($('q'),${JSON.stringify(url)});
}
</script>
</body></html>`;
}
