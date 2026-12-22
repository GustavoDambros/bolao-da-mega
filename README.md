# Bolão da Mega

Site para organizar um bolão da Mega-Sena entre amigos ou colegas: cada pessoa escolhe as cotas, paga por Pix e acompanha tudo por um link pessoal. O organizador cuida do resto em um painel.

Roda inteiro em [Cloudflare Workers](https://developers.cloudflare.com/workers/) com banco [D1](https://developers.cloudflare.com/d1/). Um bolão do tamanho de uma empresa cabe no plano gratuito. Não tem framework nem etapa de build: são três arquivos JavaScript e um SQL.

> Este projeto não tem relação com a Caixa. Ele só organiza a lista, as cotas e os pagamentos; a aposta é feita pelo organizador em uma lotérica ou no app da Caixa. Use entre pessoas que se conhecem e combine as regras antes.

## O que tem

**Para quem participa**

- Inscrição com nome, WhatsApp e número de cotas; link pessoal para voltar depois, ou entrada pelo número do WhatsApp
- Pix com o valor exato (QR Code e copia e cola), confirmado sozinho quando o Asaas está ligado
- Contagem regressiva das etapas: inscrições, pagamento, escolha dos números, bolão registrado, sorteio
- Número de cada cota, jogos do bolão, fotos dos recibos e comprovante de participação em imagem
- Link de convite: quem convida vê quem entrou por ele
- Quanto do prêmio cabe a cada cota e uma simulação de rendimento no Tesouro Selic
- Ranking por setor (ou turma, equipe, o que você configurar)
- Instalável no celular como app (PWA)

**Para o organizador (`/admin`)**

- Escolha dos jogos entre as combinações que cabem na arrecadação; valor da cota dividido ou fixo
- Lista de pessoas com busca por nome, telefone ou setor; incluir, remover, ajustar cotas, corrigir telefone
- Marcar pago à mão, ver comprovantes
- Avisar pelo WhatsApp com um toque: a mensagem já vem pronta conforme a situação (falta pagar, pagamento confirmado com o número das cotas, números escolhidos, bolão feito), o painel marca quem já foi avisado e o filtro "Falta avisar" mostra só quem falta
- Devolver pelo Asaas, com um botão, o que alguém pagou a mais
- Totais de recebimento, tarifas e quem falta pagar
- Volante para preencher os números de cada jogo, foto dos recibos, controle de entrega das cotas
- Aba Cotas: lista em ordem de número da cota ("Cotas 1–3: Fulano"), com busca por nome ou número, para marcar a entrega uma a uma
- Resultado do sorteio: acertos por jogo e prêmio por cota
- Cartaz com QR Code para imprimir (`/cartaz`)

## Como funciona

1. **Inscrições abertas.** Qualquer pessoa entra e muda as próprias cotas. O site mostra a meta e a data prevista de fechamento.
2. **Pagamento.** Quando o organizador escolhe os jogos no painel, as cotas fecham e o Pix aparece para cada pessoa. Dali em diante só o painel inclui, remove ou ajusta gente. Passado o prazo, o Pix some para quem não pagou (o organizador pode liberar caso a caso).
3. **Números.** O organizador preenche os jogos; eles aparecem para todos.
4. **Bolão feito.** O organizador marca que registrou a aposta, anexa as fotos e confirma a entrega das cotas.
5. **Sorteio.** O organizador digita as dezenas sorteadas e o site mostra os acertos.

Cada cota paga recebe um número (1, 2, 3...). O organizador fica com os primeiros; os demais recebem os menores números livres na ordem em que pagam.

Regras fixas no código: até 100 cotas, até 10 jogos com a mesma quantidade de dezenas (6 a 15), cota de no mínimo R$ 7.

## Instalação

Você precisa de uma conta na Cloudflare e do Node.js 20 ou mais novo.

```bash
git clone <este repositório> && cd bolao-da-mega
npm install
cp wrangler.example.jsonc wrangler.jsonc     # sua configuração, fora do git
npx wrangler login
npx wrangler d1 create bolao                 # copie o database_id para o wrangler.jsonc
npm run db:remote                            # cria as tabelas
npx wrangler secret put ADMIN_SENHA          # senha do painel, mínimo 8 caracteres
npm run deploy
```

Depois edite o `wrangler.jsonc` com os seus dados (próxima seção) e rode `npm run deploy` de novo.

Para marcar quem é o organizador (aparece primeiro na lista e fica com as primeiras cotas), inscreva-se pelo site e rode:

```bash
npx wrangler d1 execute bolao --remote --command "UPDATE participantes SET organizador=1 WHERE telefone='5511999990000'"
```

## Configuração

Tudo o que é do seu bolão fica em `vars` no `wrangler.jsonc`. Nada disso exige mexer no código.

| Variável | Para que serve | Exemplo |
| --- | --- | --- |
| `TITULO` | Nome do bolão em todo o site | `Bolão da Mega da Virada` |
| `SITE_URL` | Endereço público, usado nos links e no QR Code | `https://bolao.exemplo.com.br` |
| `WHATSAPP` | WhatsApp do organizador, só números com 55 e DDD | `5511999990000` |
| `PIX_CHAVE`, `PIX_NOME`, `PIX_CIDADE` | Pix do organizador, usado enquanto o Asaas não está ligado | |
| `SORTEIO_EM` | Data e hora do sorteio (ISO), para a contagem regressiva | `2027-12-31T22:00:00-03:00` |
| `SORTEIO_TXT` | A mesma data por extenso | `31 de dezembro, às 22h` |
| `APOSTAS_ATE_TXT` | Até quando a Caixa aceita apostas | `20h de 31/12` |
| `PREMIO` | Prêmio estimado em reais, só números | `600000000` |
| `PREMIO_TXT` | O prêmio por extenso | `R$ 600 milhões` |
| `PREMIO_NOTA` | Complemento da frase do prêmio | `que não acumula` |
| `NOTA_RODAPE` | Observação livre no fim das regras | |
| `PRECO_APOSTA` | Preço da aposta simples de 6 dezenas | `6` |
| `SETORES` | Grupos para escolher, separados por vírgula. Sem ela o campo não aparece | `Financeiro,RH,Vendas` |
| `SETOR_ROTULO` | Nome do campo de grupo | `Setor na empresa` |
| `SETOR_FORA` | Opção de quem não é de nenhum grupo | `Não sou da empresa` |
| `ASAAS_URL` | API do Asaas (produção ou sandbox) | `https://api.asaas.com/v3` |

Só `TITULO` e os dados de Pix e WhatsApp são necessários. Sem `PREMIO`, os blocos sobre o prêmio somem; sem `SORTEIO_EM`, a contagem do sorteio some.

Segredos, criados com `npx wrangler secret put NOME` ou no painel da Cloudflare (nunca no arquivo):

- `ADMIN_SENHA`: senha do painel `/admin`
- `ASAAS_API_KEY`: chave de API do Asaas (opcional)

Meta de cotas, valor previsto ou fixo da cota, prazos e data de fechamento são definidos no próprio painel, na aba Resumo.

### Ícones e imagem do link

Os ícones do app e a imagem que aparece quando o link é compartilhado ficam em `src/icons.js`. Para trocar os textos:

```bash
npm i -D playwright && npx playwright install chromium
cp tools/icones.exemplo.json tools/icones.json     # edite os textos
node tools/gera-icones.cjs tools/icones.json
```

## Pagamento pelo Asaas (confirmação automática)

Sem o Asaas, o site mostra um Pix da sua chave com o valor certo, a pessoa envia o comprovante e você marca o pago no painel. Com o Asaas, o pagamento é confirmado sozinho.

1. No Asaas: Integrações > Chaves de API > gerar uma chave de produção. A conta precisa ter uma chave Pix ativa.
2. `npx wrangler secret put ASAAS_API_KEY`
3. Em `/admin`, no quadro "Pagamento pelo Asaas", informe o e-mail e ative a confirmação automática. O painel cadastra o aviso de pagamento (webhook) na sua conta Asaas, com um token aleatório guardado no banco.

Por baixo:

- Cada participante recebe um QR Code Pix estático do Asaas com o valor exato (`POST /v3/pix/qrCodes/static`, pagamento único). Se as cotas ou o valor mudam, o site gera outro e apaga o antigo.
- Quando o Pix cai, o Asaas chama `/api/asaas/webhook`. O site confere o token, busca a cobrança no Asaas e marca o pago se o total recebido cobre o valor devido. Estorno desmarca. Avisos de outras cobranças da sua conta são ignorados.
- Se o aviso não chegar, a página do participante consulta o Asaas de tempos em tempos e o painel tem o botão "Conferir pagamentos agora".
- "Marcar pago" à mão continua valendo e nunca é desfeito pelo Asaas.
- Estorno parcial: o site soma os itens de `refunds` da cobrança (menos os cancelados) e considera o recebido menos o devolvido. Se o que sobrou ainda cobre o valor devido, a pessoa continua paga e com os mesmos números de cota. Útil quando o valor da cota cai depois que parte do grupo já pagou.
- Valor realmente pago: o painel e o link de cada pessoa mostram o que ela pagou (o recebido pelo Asaas, ou o valor anotado ao marcar o pago à mão), e não o valor de hoje da cota. Os totais "Recebido", "Falta receber" e a sobra usam esses valores. Banco já existente: `ALTER TABLE participantes ADD COLUMN pago_centavos INTEGER`.
- Valor de acerto (campo opcional no painel): quando a cota mudou no meio do caminho, é o valor final que cada cota deve ter pago. O painel mostra, por pessoa e no total, quanto cobrar de quem pagou menos e quanto devolver a quem pagou mais, e o filtro "Com diferença" lista quem são. Não muda o Pix de quem ainda vai pagar, e devolver até o valor de acerto não tira o pago de ninguém.
- Complemento do acerto (opcional): com "Cobrar pelo site a diferença" ligado, quem pagou menos que o valor de acerto vê no próprio link a mensagem do organizador e um Pix do valor exato que falta, confirmado sozinho pelo Asaas. A pessoa continua paga o tempo todo. Com "Avisar quem pagou mais" ligado, quem pagou acima do acerto vê quanto tem a receber de volta e um botão para falar com o organizador. O botão de WhatsApp do painel já sai com a mensagem de cada caso.
- Aumento do valor da cota: quem já pagou o valor antigo continua pago e com os mesmos números; só um estorno tira o pago. Quem ainda não pagou passa a ver o Pix com o valor novo.
- Se o Asaas não responde em 10 segundos, o link da pessoa mostra um aviso em vez de ficar carregando, e o aviso de pagamento é reenviado pelo Asaas depois.
- Devolução pelo painel: quando alguém pagou mais do que deve (por exemplo, a cota caiu de R$ 50 para R$ 49), a linha da pessoa ganha o botão "Devolver", que pede ao Asaas o estorno só da diferença (`POST /v3/payments/{id}/refund`). O servidor reserva o valor antes de chamar o Asaas, então dois cliques não viram duas devoluções.
- Tarifas dependem da sua conta no Asaas. O painel mostra o valor líquido e a tarifa de cada pagamento.

Para testar no sandbox, use `ASAAS_URL` = `https://api-sandbox.asaas.com/v3` e uma chave de homologação.

Quem instalou antes do tratamento de estorno parcial precisa rodar uma vez os dois comandos abaixo e refazer a ligação com o Asaas no painel, para o aviso incluir os eventos de estorno parcial.

```bash
npx wrangler d1 execute bolao --remote --command "ALTER TABLE pagamentos ADD COLUMN estornado_centavos INTEGER NOT NULL DEFAULT 0"
npx wrangler d1 execute bolao --remote --command "ALTER TABLE pagamentos ADD COLUMN pedido_centavos INTEGER NOT NULL DEFAULT 0"
```

## Rodando na sua máquina

```bash
printf 'ADMIN_SENHA=senha-teste-123\n' > .dev.vars
npm run db:local
npm run dev            # http://localhost:8787
```

### Testes

```bash
npm test                              # todas as baterias
bash tests/roda.sh fluxo cota-fixa    # só algumas
```

Os testes sobem um Asaas simulado (`tests/mock-asaas.mjs`) e o `wrangler dev` com um banco novo para cada bateria, usando `tests/wrangler.test.jsonc`. Não tocam em nada real.

## Estrutura

```
src/index.js    servidor: rotas, regras, Pix, Asaas
src/pages.js    as páginas (site, painel e cartaz), com HTML, CSS e JavaScript juntos
src/icons.js    ícones e imagem do link em base64 (gerado)
schema.sql      tabelas do D1
tests/          baterias de teste e Asaas simulado
tools/          gerador de ícones
```

Um detalhe para quem for mexer em `src/pages.js`: o JavaScript do navegador fica dentro de template literals do servidor. Por isso ele não usa crases nem `${`, e as barras invertidas vão em dobro.

## Segurança e privacidade

- O link pessoal (`/p/<código>`) é a credencial de cada participante. A entrada pelo WhatsApp é uma conveniência: quem sabe o número de alguém consegue ver o perfil dessa pessoa. Há limite de tentativas por conexão, mas avalie se isso serve para o seu grupo.
- A lista pública mostra primeiro nome e último sobrenome, cotas e situação do pagamento. Telefones só aparecem no painel.
- Opção no painel ("Quem vê os jogos e as cotas"): com ela ligada, os números dos jogos, a lista de pessoas, as cotas e o ranking dos setores aparecem só para quem tem conta. O servidor nem envia esses dados a visitantes, que recebem apenas os totais. Desligada por padrão. As fotos dos recibos sempre exigem conta.
- O painel tem uma senha única. Use uma senha forte e não a compartilhe.

## Licença

[MIT](LICENSE). Use, adapte e publique à vontade.
