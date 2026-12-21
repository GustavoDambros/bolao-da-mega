CREATE TABLE IF NOT EXISTS participantes (
  id TEXT PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL,
  telefone TEXT,
  cotas INTEGER NOT NULL CHECK (cotas >= 1),
  pago INTEGER NOT NULL DEFAULT 0,
  pago_em INTEGER,
  pago_via TEXT,
  pago_centavos INTEGER,
  manual INTEGER NOT NULL DEFAULT 0,
  organizador INTEGER NOT NULL DEFAULT 0,
  entregue_em INTEGER,
  setor TEXT,
  indicado_por TEXT,
  acesso_tel_em INTEGER,
  pix_liberado INTEGER NOT NULL DEFAULT 0,
  criado_em INTEGER NOT NULL,
  atualizado_em INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_part_tel ON participantes(telefone) WHERE telefone IS NOT NULL AND telefone <> '';

CREATE TABLE IF NOT EXISTS comprovantes (
  participante_id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL,
  dados BLOB NOT NULL,
  em INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS config (
  k TEXT PRIMARY KEY,
  v TEXT NOT NULL
);

-- Asaas: QR Codes Pix gerados por participante e pagamentos recebidos
CREATE TABLE IF NOT EXISTS cobrancas (
  qr_id TEXT PRIMARY KEY,
  participante_id TEXT NOT NULL,
  valor_centavos INTEGER NOT NULL,
  payload TEXT NOT NULL,
  criado_em INTEGER NOT NULL,
  conferido_em INTEGER,
  ativo INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_cob_part ON cobrancas(participante_id);

CREATE TABLE IF NOT EXISTS pagamentos (
  payment_id TEXT PRIMARY KEY,
  qr_id TEXT NOT NULL,
  participante_id TEXT NOT NULL,
  valor_centavos INTEGER NOT NULL,
  status TEXT NOT NULL,
  em INTEGER NOT NULL,
  recibo_url TEXT,
  liquido_centavos INTEGER,
  recibo_tent INTEGER NOT NULL DEFAULT 0,
  estornado_centavos INTEGER NOT NULL DEFAULT 0,
  pedido_centavos INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_pag_part ON pagamentos(participante_id);

-- Número de cada cota (1, 2, 3...). O organizador recebe os primeiros quando fecha o bolão; os outros, na ordem em que pagam.
CREATE TABLE IF NOT EXISTS numeros (
  n INTEGER PRIMARY KEY,
  participante_id TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_num_part ON numeros(participante_id);

-- Fotos dos recibos da lotérica (só quem tem link pessoal vê)
CREATE TABLE IF NOT EXISTS recibos (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL,
  dados BLOB NOT NULL,
  em INTEGER NOT NULL
);

-- Tentativas de entrar pelo número de WhatsApp (para limitar chutes); linhas com mais de um dia são apagadas
CREATE TABLE IF NOT EXISTS tentativas (
  ip TEXT NOT NULL,
  em INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_tent_ip ON tentativas(ip, em);
