import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarApp } from '../src/app.js';

test('fluxo principal, validações e isolamento entre usuários', async t => {
  const s = criarApp(':memory:').listen(0);
  t.after(() => s.close());
  const base = `http://localhost:${s.address().port}`;
  const cliente = () => {
    let cookie = '';
    return async (rota, method = 'GET', body) => {
      const r = await fetch(`${base}/api/${rota}`, { method, body: body && JSON.stringify(body),
        headers: { cookie, 'Content-Type': 'application/json' } });
      cookie = r.headers.get('set-cookie')?.split(';')[0] ?? cookie;
      return { s: r.status, j: await r.json(), retry: r.headers.get('retry-after') };
    };
  };
  const a = cliente(), b = cliente();
  const conta = email => ({ nome: 'Teste', email, senha: 'senha-segura' });
  assert.deepEqual((await a('saude')).j, { status: 'ok' });
  assert.equal((await a('tarefas')).s, 401);
  assert.equal((await a('cadastro', 'POST', conta('a@x.com'))).s, 200);
  assert.equal((await b('cadastro', 'POST', conta('b@x.com'))).s, 200);
  assert.equal((await cliente()('cadastro', 'POST', conta('a@x.com'))).s, 409);
  assert.equal((await cliente()('cadastro', 'POST', { ...conta('senha@x.com'), senha: 's'.repeat(129) })).s, 400);
  const cat = (await a('categorias', 'POST', { nome: 'Estudos' })).j.id_categoria;
  assert.equal((await a(`categorias/${cat}`, 'PUT', { nome: 'Faculdade' })).j.nome, 'Faculdade');
  const tar = await a('tarefas', 'POST', { titulo: 'DER', id_categoria: cat, prioridade: 'alta' });
  assert.equal(tar.s, 201);
  const url = `tarefas/${tar.j.id_tarefa}`;
  assert.equal((await a(url, 'PUT', { status: 'concluida' })).j.titulo, 'DER');
  assert.equal((await a('tarefas', 'POST', { titulo: '' })).s, 400);
  assert.equal((await a('tarefas', 'POST', { titulo: 'x', data_vencimento: '2026-02-31' })).s, 400);
  assert.equal((await a('compromissos', 'POST', { titulo: 'Aula', data_hora_inicio: '2026-12-14T08:00' })).s, 201);
  assert.deepEqual((await b('tarefas')).j, []);
  assert.equal((await b(url, 'PUT', { titulo: 'invasão' })).s, 404);
  assert.equal((await b(url, 'DELETE')).s, 404);
  assert.equal((await b('tarefas', 'POST', { titulo: 'x', id_categoria: cat })).s, 400);
  assert.equal((await a(`categorias/${cat}`, 'DELETE')).s, 200);
  assert.equal((await a('tarefas')).j[0].id_categoria, null);
  assert.equal((await a(url, 'DELETE')).s, 200);
  await a('logout', 'POST', {});
  assert.equal((await a('eu')).s, 401);
  assert.equal((await a('login', 'POST', conta('a@x.com'))).s, 200);
  assert.equal((await cliente()('login', 'POST', { email: 'a@x.com', senha: 'senha-incorreta' })).s, 401);
  assert.equal((await cliente()('login', 'POST', conta('a@x.com'))).s, 200);
  for (let i = 0; i < 5; i++)
    assert.equal((await cliente()('login', 'POST', { email: 'a@x.com', senha: 'senha-incorreta' })).s, 401);
  const bloqueio = await cliente()('login', 'POST', conta('a@x.com'));
  assert.equal(bloqueio.s, 429);
  assert.ok(Number(bloqueio.retry) > 0);
});
