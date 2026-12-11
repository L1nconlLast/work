# Organiza

Sistema web de organização pessoal: tarefas, categorias, compromissos e painel de status.

## Rodar
Precisa do Node.js 22.13 ou superior. Não há dependências para instalar.

    npm start    # http://localhost:3000
    npm test

O banco SQLite (`organiza.db`) é criado na primeira execução. Em produção com HTTPS, defina `COOKIE_SECURE=1`.

## Estrutura
- `src/app.js` API, autenticação e regras de negócio
- `src/schema.sql` modelo relacional
- `public/index.html` interface responsiva
- `test/` testes da API
- `docs/` mini-mundo e requisitos (v0.1)

## Decisões provisórias (validar com a equipe)
- Tarefas e compromissos são entidades separadas.
- Uma categoria por tarefa (opcional).
- Prioridade: baixa, média, alta. Status: pendente, em andamento, concluída.
- Término do compromisso é opcional. Sem lembretes na v0.1.
- Node.js + SQLite (tabela extra `sessao` para o login).

## Pendências
Hospedagem, limite de tentativas de login, recuperação de senha e revisão após a pesquisa com usuários.
