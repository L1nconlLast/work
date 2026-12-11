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
- Busca por título, detalhes e categoria
- Filtros por estado, prioridade, categoria e prazo
- Painel com pendentes, concluídas e atrasadas
- Isolamento dos registros por usuário
- Limite de cinco tentativas de login por IP a cada 15 minutos
- Senhas entre 8 e 128 caracteres

## Implantação
O Blueprint `render.yaml` configura uma publicação no Render com Node.js 22.13, verificação de saúde e disco persistente para o SQLite. A instância `starter` e o disco são recursos pagos; confira os valores atuais no Render antes de criar o serviço. Este repositório não cria o serviço automaticamente.

1. No painel do Render, crie um Blueprint conectado a este repositório.
2. Revise e aprove o plano pago e o disco de 1 GB antes de criar o serviço.
3. O Blueprint define `DB_FILE`, `COOKIE_SECURE` e `TRUST_PROXY` para o ambiente HTTPS do Render.

O SQLite precisa ficar em armazenamento persistente. O disco do Render limita o serviço a uma única instância e os deploys podem causar uma breve interrupção. Faça backups regulares do arquivo do banco. O limitador de login também é mantido em memória; em uma implantação com várias instâncias, substitua-o por um armazenamento compartilhado antes de escalar.

## Planejamento e acompanhamento
- O planejamento inicial completo está em `docs/Planejamento_Inicial.md`.
- Os casos e resultados dos testes estão em `docs/Registro_de_Testes.md`.
- O quadro Kanban público está em [Organiza - Planejamento](https://github.com/users/L1nconlLast/projects/1); use a visualização **Kanban** e o campo **Etapa**.
- O GitHub Actions executa os testes automaticamente em cada push e pull request.

## Decisões provisórias (validar com a equipe)
- Tarefas e compromissos são entidades separadas.
- Uma categoria por tarefa (opcional).
- Prioridade: baixa, média, alta. Status: pendente, em andamento, concluída.
- Término do compromisso é opcional. Sem lembretes nesta versão.
- Node.js + SQLite (tabela extra `sessao` para o login).

## Pendências
Aprovar os custos e provisionar o serviço Render, configurar e testar backups, recuperação de senha, armazenamento compartilhado caso haja múltiplas instâncias, testes em celulares reais e revisão após pesquisa com usuários.
