# Registro de Testes — Organiza

## Ambiente

- Node.js 22.13 ou superior
- Banco SQLite em memória
- Servidor HTTP local
- Execução por `npm test`

## Casos automatizados

| Caso | Resultado esperado | Resultado |
|---|---|---|
| Endpoint de saúde | HTTP 200 e status `ok` | Aprovado |
| Acesso sem autenticação | HTTP 401 | Aprovado |
| Cadastro válido | HTTP 200 e sessão criada | Aprovado |
| E-mail duplicado | HTTP 409 | Aprovado |
| Login com senha incorreta | HTTP 401 | Aprovado |
| CRUD de tarefa | Criar, editar e excluir | Aprovado |
| Validação de título vazio | HTTP 400 | Aprovado |
| Validação de data inexistente | HTTP 400 | Aprovado |
| Isolamento entre usuários | Nenhum dado compartilhado | Aprovado |
| Categoria inválida de outro usuário | HTTP 400 | Aprovado |
| Alteração do registro de outro usuário | HTTP 404 | Aprovado |
| Logout | Sessão invalidada | Aprovado |

## Testes de interface previstos

- Responsividade em celular, tablet e computador
- Cadastro e login em navegador
- Filtros de tarefas
- Exclusão de categoria e atualização das tarefas
- Mensagens de erro visíveis
- Encerramento da sessão

## Evidência

A suíte automatizada foi executada em 11 de dezembro de 2026 por meio de `npm test`; o teste principal passou com 1 suíte e 1 teste aprovado.
