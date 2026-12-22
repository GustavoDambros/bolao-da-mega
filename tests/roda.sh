#!/bin/bash
# Sobe um ambiente local (Asaas simulado + wrangler dev com banco novo) e roda as baterias de teste.
#   npm test                             todas as baterias
#   bash tests/roda.sh fluxo cota-fixa   só as escolhidas
# Cada bateria usa um banco novo em .wrangler/testes/ (pode apagar a pasta quando quiser).
cd "$(dirname "$0")/.." || exit 1
CFG=tests/wrangler.test.jsonc
W="node node_modules/wrangler/bin/wrangler.js"
SUITES=("$@")
[ ${#SUITES[@]} -eq 0 ] && SUITES=(paginas fluxo numeros recursos recibo-asaas convites-entrar telefone-tarifa liberar-pix cota-fixa estorno-parcial devolver aumento acerto complemento so-conta)
FALHOU=0
for s in "${SUITES[@]}"; do
  echo "== $s"
  if [ "$s" = paginas ]; then node tests/paginas.mjs || FALHOU=1; continue; fi
  D=".wrangler/testes/$s-$(date +%s)"; mkdir -p "$D"
  $W d1 execute bolao --local --config $CFG --persist-to "$D" --file=schema.sql >/dev/null 2>&1
  [ -f "tests/$s.sql" ] && $W d1 execute bolao --local --config $CFG --persist-to "$D" --file="tests/$s.sql" >/dev/null 2>&1
  node tests/mock-asaas.mjs > "$D/asaas.log" 2>&1 & MOCK=$!
  $W dev --config $CFG --port 8787 --ip 127.0.0.1 --persist-to "$D" > "$D/dev.log" 2>&1 & DEV=$!
  for i in $(seq 1 60); do curl -s -o /dev/null http://127.0.0.1:8787/api/estado && break; sleep 1; done
  node "tests/$s.mjs" > "$D/saida.log" 2>&1 || FALHOU=1
  grep -v "^ok" "$D/saida.log"
  kill $MOCK $DEV 2>/dev/null; wait $MOCK $DEV 2>/dev/null
  for i in $(seq 1 20); do curl -s -o /dev/null http://127.0.0.1:8787/api/estado || break; sleep 0.5; done
done
[ $FALHOU -eq 0 ] && echo "Todas as baterias passaram." || echo "Houve falha."
exit $FALHOU
