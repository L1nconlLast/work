# Organiza

Sistema web de organização pessoal: tarefas, categorias, compromissos e painel de status.

Versão atual: 2.0.

## Rodar
Precisa do Node.js 22.13 ou superior. Não há dependências para instalar.

```bash
npm start
npm test
```

O banco SQLite (`organiza.db`) é criado na primeira execução. Em produção com HTTPS, defina `COOKIE_SECURE=1`.

## Estrutura
- `src/app.js` API, autenticação e regras de negócio
- `src/schema.sql` modelo relacional
- `public/index.html` interface responsiva
- `test/` testes da API
- `docs/` mini-mundo e requisitos (v0.1)

## Funcionalidades
- Cadastro, login e logout com sessão protegida por cookie `HttpOnly`
- CRUD de tarefas, categorias e compromissos
- Prazo, prioridade e status para tarefas
- Filtros por status, prioridade e categoria
- Painel com pendentes, concluídas e atrasadas
- Isolamento dos registros por usuário

## Implantação
O projeto pode ser publicado em qualquer plataforma Node.js que ofereça suporte ao Node.js 22.13 ou superior.

1. Configure `PORT` com a porta fornecida pela plataforma.
2. Configure `DB_FILE` com o caminho persistente do banco SQLite.
3. Configure `COOKIE_SECURE=1` quando o site estiver disponível por HTTPS.
4. Execute `npm start`.

## Planejamento e acompanhamento
- O planejamento inicial completo está em `docs/Planejamento_Inicial.md`.
- Os casos e resultados dos testes estão em `docs/Registro_de_Testes.md`.
- Alterações de escopo, impedimentos e decisões devem ser registrados no quadro Kanban do GitHub Projects.
- O GitHub Actions executa os testes automaticamente em cada push e pull request.

## Decisões provisórias (validar com a equipe)
- Tarefas e compromissos são entidades separadas.
- Uma categoria por tarefa (opcional).
- Prioridade: baixa, média, alta. Status: pendente, em andamento, concluída.
- Término do compromisso é opcional. Sem lembretes nesta versão.
- Node.js + SQLite (tabela extra `sessao` para o login).

## Pendências
Publicação em ambiente de nuvem, limite de tentativas de login, recuperação de senha e revisão após pesquisa com usuários.
