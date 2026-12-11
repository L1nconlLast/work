PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS usuario(
  id_usuario INTEGER PRIMARY KEY, nome TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
  senha_hash TEXT NOT NULL, data_cadastro TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sessao(
  token_hash TEXT PRIMARY KEY, expira INTEGER NOT NULL,
  id_usuario INTEGER NOT NULL REFERENCES usuario ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS categoria(
  id_categoria INTEGER PRIMARY KEY,
  id_usuario INTEGER NOT NULL REFERENCES usuario ON DELETE CASCADE,
  nome TEXT NOT NULL, descricao TEXT);
CREATE TABLE IF NOT EXISTS tarefa(
  id_tarefa INTEGER PRIMARY KEY,
  id_usuario INTEGER NOT NULL REFERENCES usuario ON DELETE CASCADE,
  id_categoria INTEGER REFERENCES categoria ON DELETE SET NULL,
  titulo TEXT NOT NULL, descricao TEXT, data_vencimento TEXT,
  prioridade TEXT NOT NULL CHECK(prioridade IN ('baixa','media','alta')),
  status TEXT NOT NULL CHECK(status IN ('pendente','em_andamento','concluida')),
  data_criacao TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS compromisso(
  id_compromisso INTEGER PRIMARY KEY,
  id_usuario INTEGER NOT NULL REFERENCES usuario ON DELETE CASCADE,
  titulo TEXT NOT NULL, descricao TEXT,
  data_hora_inicio TEXT NOT NULL, data_hora_fim TEXT);
