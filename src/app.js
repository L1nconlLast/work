import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';

const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const fail = (status, msg) => { throw Object.assign(new Error(msg), { status }); };
const sha = t => createHash('sha256').update(t).digest('hex');
const hash = (senha, salt = randomBytes(16).toString('hex')) =>
  `${salt}:${scryptSync(senha, salt, 64).toString('hex')}`;
const verificarSenha = (senha, senhaHash) => {
  const [salt, digest] = String(senhaHash).split(':');
  if (!salt || !digest) return false;
  const calculado = Buffer.from(hash(senha, salt).split(':')[1], 'hex');
  const esperado = Buffer.from(digest, 'hex');
  return calculado.length === esperado.length && timingSafeEqual(calculado, esperado);
};
const texto = (v, nome, obrigatorio = false, max = 200) => {
  const s = typeof v === 'string' ? v.trim() : '';
  if (obrigatorio && !s) fail(400, `Informe ${nome}.`);
  if (s.length > max) fail(400, `Texto muito longo em ${nome}.`);
  return s || null;
};
const opcao = (v, lista) => lista.includes(v) ? v : fail(400, `Valor inválido: use ${lista.join(', ')}.`);
// Aceita AAAA-MM-DD ou AAAA-MM-DDTHH:MM, rejeitando datas inexistentes (ex.: 31/02)
const data = (v, comHora) => {
  const re = comHora ? /^\d{4}-\d\d-\d\dT\d\d:\d\d$/ : /^\d{4}-\d\d-\d\d$/;
  const d = new Date(comHora ? `${v}Z` : `${v}T00:00Z`);
  if (!re.test(v) || isNaN(d) || !d.toISOString().startsWith(v)) fail(400, 'Data ou horário inválido.');
  return v;
};

export function criarApp(arquivo = 'organiza.db') {
  const db = new DatabaseSync(arquivo);
  db.exec(read('./schema.sql'));
  const get = (sql, ...a) => db.prepare(sql).get(...a);
  const all = (sql, ...a) => db.prepare(sql).all(...a);
  const run = (sql, ...a) => db.prepare(sql).run(...a);
  const tentativasLogin = new Map();
  const limiteTentativas = 5;
  const janelaLogin = 15 * 60 * 1000;
  const ipDaRequisicao = req => {
    const encaminhados = process.env.TRUST_PROXY === '1' ? req.headers['x-forwarded-for'] : '';
    return (typeof encaminhados === 'string' ? encaminhados.split(',').pop().trim() : '') ||
      req.socket.remoteAddress || 'desconhecido';
  };
  run('DELETE FROM sessao WHERE expira<=?', Date.now());

  function registrarFalhaLogin(req) {
    const ip = ipDaRequisicao(req);
    const agora = Date.now();
    let estado = tentativasLogin.get(ip);
    if (!estado || estado.expira <= agora) estado = { quantidade: 0, expira: agora + janelaLogin };
    estado.quantidade++;
    if (estado.quantidade === limiteTentativas) estado.expira = agora + janelaLogin;
    tentativasLogin.set(ip, estado);
    if (tentativasLogin.size > 1000) {
      for (const [chave, valor] of tentativasLogin) if (valor.expira <= agora) tentativasLogin.delete(chave);
    }
  }
  function verificarLimiteLogin(req, res) {
    const ip = ipDaRequisicao(req);
    const estado = tentativasLogin.get(ip);
    if (estado?.expira > Date.now() && estado.quantidade >= limiteTentativas) {
      res.setHeader('Retry-After', Math.ceil((estado.expira - Date.now()) / 1000));
      fail(429, 'Muitas tentativas de login. Aguarde 15 minutos e tente novamente.');
    }
  }

  const recursos = {
    categorias: { tabela: 'categoria', pk: 'id_categoria', ordem: 'nome', validar: b => ({
      nome: texto(b.nome, 'o nome', true), descricao: texto(b.descricao, 'a descrição') }) },
    tarefas: { tabela: 'tarefa', pk: 'id_tarefa', ordem: 'data_vencimento IS NULL, data_vencimento, id_tarefa',
      validar: (b, uid) => {
        const cat = b.id_categoria ? Number(b.id_categoria) : null;
        if (cat && !get('SELECT 1 FROM categoria WHERE id_categoria=? AND id_usuario=?', cat, uid))
          fail(400, 'Categoria inválida.');
        return { titulo: texto(b.titulo, 'o título', true), descricao: texto(b.descricao, 'a descrição', false, 2000),
          data_vencimento: b.data_vencimento ? data(b.data_vencimento) : null, id_categoria: cat,
          prioridade: opcao(b.prioridade ?? 'media', ['baixa', 'media', 'alta']),
          status: opcao(b.status ?? 'pendente', ['pendente', 'em_andamento', 'concluida']) };
      } },
    compromissos: { tabela: 'compromisso', pk: 'id_compromisso', ordem: 'data_hora_inicio', validar: b => {
      const ini = data(b.data_hora_inicio, true);
      const fim = b.data_hora_fim ? data(b.data_hora_fim, true) : null;
      if (fim && fim < ini) fail(400, 'O término deve ser depois do início.');
      return { titulo: texto(b.titulo, 'o título', true), descricao: texto(b.descricao, 'a descrição', false, 2000),
        data_hora_inicio: ini, data_hora_fim: fim };
    } },
  };

  const cookie = (token, idade) =>
    `sid=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${idade}${process.env.COOKIE_SECURE ? '; Secure' : ''}`;
  function entrar(res, u) {
    const token = randomBytes(32).toString('hex');
    run('INSERT INTO sessao VALUES(?,?,?)', sha(token), Date.now() + 7 * 864e5, u.id_usuario);
    res.setHeader('Set-Cookie', cookie(token, 604800));
    return { nome: u.nome, email: u.email };
  }

  async function corpo(req) {
    if (!req.headers['content-type']?.startsWith('application/json')) fail(415, 'Envie JSON.');
    let s = '';
    for await (const c of req) {
      s += c;
      if (Buffer.byteLength(s) > 1e4) fail(413, 'Requisição grande demais.');
    }
    let valor;
    try { valor = JSON.parse(s); } catch { fail(400, 'JSON inválido.'); }
    if (!valor || typeof valor !== 'object' || Array.isArray(valor)) fail(400, 'Envie um objeto JSON.');
    return valor;
  }

  async function api(req, res, [nome, id]) {
    const m = req.method;
    if (nome === 'saude' && m === 'GET') return { status: 'ok' };
    if (m === 'POST' && (nome === 'cadastro' || nome === 'login')) {
      const b = await corpo(req);
      const email = String(b.email ?? '').trim().toLowerCase();
      const senha = String(b.senha ?? '');
      if (nome === 'cadastro') {
        if (!/^\S+@\S+\.\S+$/.test(email)) fail(400, 'E-mail inválido.');
        if (email.length > 254) fail(400, 'E-mail muito longo.');
        if (senha.length < 8 || senha.length > 128)
          fail(400, 'A senha precisa ter entre 8 e 128 caracteres.');
        const n = texto(b.nome, 'o nome', true);
        if (get('SELECT 1 FROM usuario WHERE email=?', email)) fail(409, 'E-mail já cadastrado.');
        run('INSERT INTO usuario(nome,email,senha_hash) VALUES(?,?,?)', n, email, hash(senha));
      } else {
        verificarLimiteLogin(req, res);
      }
      const u = get('SELECT * FROM usuario WHERE email=?', email);
      if (senha.length > 128 || !u || !verificarSenha(senha, u.senha_hash)) {
        if (nome === 'login') registrarFalhaLogin(req);
        fail(401, 'E-mail ou senha incorretos.');
      }
      if (nome === 'login') tentativasLogin.delete(ipDaRequisicao(req));
      return entrar(res, u);
    }
    const token = /(?:^|; )sid=(\w+)/.exec(req.headers.cookie ?? '')?.[1] ?? '';
    const u = get(`SELECT usuario.* FROM sessao JOIN usuario USING(id_usuario)
      WHERE token_hash=? AND expira>?`, sha(token), Date.now()) ?? fail(401, 'Faça login.');
    const uid = u.id_usuario;
    if (nome === 'eu' && m === 'GET') return { nome: u.nome, email: u.email };
    if (nome === 'logout' && m === 'POST') {
      run('DELETE FROM sessao WHERE token_hash=?', sha(token));
      res.setHeader('Set-Cookie', cookie('', 0));
      return {};
    }
    if (!Object.hasOwn(recursos, nome)) fail(404, 'Rota não encontrada.');
    const { tabela, pk, ordem, validar } = recursos[nome];
    if (!id && m === 'GET') return all(`SELECT * FROM ${tabela} WHERE id_usuario=? ORDER BY ${ordem}`, uid);
    if (!id && m === 'POST') {
      const d = validar(await corpo(req), uid), k = Object.keys(d);
      const r = run(`INSERT INTO ${tabela}(id_usuario,${k}) VALUES(?${',?'.repeat(k.length)})`, uid, ...Object.values(d));
      res.statusCode = 201;
      return { [pk]: Number(r.lastInsertRowid), ...d };
    }
    const onde = `WHERE ${pk}=? AND id_usuario=?`;
    const atual = get(`SELECT * FROM ${tabela} ${onde}`, Number(id), uid) ?? fail(404, 'Registro não encontrado.');
    if (m === 'PUT') {
      const d = validar({ ...atual, ...await corpo(req) }, uid);
      run(`UPDATE ${tabela} SET ${Object.keys(d).map(k => `${k}=?`)} ${onde}`, ...Object.values(d), Number(id), uid);
      return { ...atual, ...d };
    }
    if (m === 'DELETE') { run(`DELETE FROM ${tabela} ${onde}`, Number(id), uid); return {}; }
    fail(405, 'Método não permitido.');
  }

  const server = createServer(async (req, res) => {
    const partes = req.url.split('?')[0].split('/').filter(Boolean);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    if (partes[0] !== 'api') {
      if (partes.length) return res.writeHead(404).end();
      res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:");
      return res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(read('../public/index.html'));
    }
    res.setHeader('Cache-Control', 'no-store');
    let saida;
    try { saida = await api(req, res, partes.slice(1)); }
    catch (e) {
      res.statusCode = e.status ?? 500;
      if (!e.status) console.error(e);
      saida = { erro: e.status ? e.message : 'Erro interno.' };
    }
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(saida));
  });
  server.on('close', () => db.close());
  return server;
}
