// Confere as páginas geradas: o JavaScript de cada uma compila, todo id usado existe,
// e textos vindos da configuração saem escapados. Roda sem servidor: node tests/paginas.mjs
import { paginaPublica, paginaAdmin, paginaCartaz } from '../src/pages.js';
import vm from 'node:vm';
let falhas = 0;
const ok = (c, n, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + n + (c ? '' : ' -> ' + JSON.stringify(extra))); if (!c) falhas++; };
const cheia = { titulo: 'Bolão da Firma', sorteioEm: Date.parse('2030-01-01T11:00:00-03:00'), sorteioTxt: '1º de janeiro, às 11h', apostasTxt: '22h de 31/12', premio: 1000000000, premioTxt: 'R$ 1 bilhão', premioNota: 'que não acumula', notaRodape: 'Valores de exemplo.', precoAposta: 6, ddd: '11' };
const perigosa = { ...cheia, titulo: 'Bolão </script><b onload=x>"\'&', premioTxt: '<i>1 bi</i>' };
for (const [rot, cfg] of [['configuração completa', cheia], ['sem configuração', undefined], ['título com caracteres perigosos', perigosa]]) {
  for (const [n, html] of [['site', paginaPublica('https://x.y', cfg)], ['painel', paginaAdmin(cfg)], ['cartaz', paginaCartaz('https://x.y', cfg)]]) {
    const sc = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]; let erro = '';
    try { for (const m of sc) new vm.Script(m[1]); } catch (e) { erro = String(e); }
    const ids = [...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
    const falta = [...new Set([...html.matchAll(/(?:\$|mostra|aviso)\('([A-Za-z0-9]+)'/g)].map((m) => m[1]))].filter((x) => !ids.includes(x) && x !== 'rc');
    ok(sc.length === 1 && !erro && !falta.length, rot + ': ' + n, { scripts: sc.length, erro, falta });
  }
}
const p = paginaPublica('https://x.y', cheia);
ok(/<title>Bolão da Firma<\/title>/.test(p) && /<h1>Bolão da Firma<\/h1>/.test(p), 'título configurado aparece na página');
ok(/placeholder="\(11\) 99999-9999"/.test(p), 'exemplo de telefone usa o DDD configurado');
const t = paginaPublica('https://x.y', { ...cheia, setorRotulo: 'Turma', setorFora: 'Sou convidado' });
ok(/<label for="setor">Turma \(opcional\)<\/label>/.test(t) && /<option value="">Sou convidado<\/option>/.test(t) && /Setor na empresa \(opcional\)/.test(p), 'nome do campo de setor é configurável');
const q = paginaPublica('https://x.y');
ok(/<h1>Bolão da Mega-Sena<\/h1>/.test(q) && !/<p class="lead"/.test(q), 'sem configuração: título padrão e sem frase de prêmio');
const m = paginaPublica('https://x.y', perigosa);
ok(!/<b onload/.test(m) && !/<\/script><b/.test(m.match(/var CFG=[^\n]*/)[0]), 'título perigoso sai escapado no HTML e no script');
console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK');
process.exit(falhas ? 1 : 0);
