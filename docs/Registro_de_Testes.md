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
| Senha acima do limite permitido | HTTP 400 | Aprovado |
| Login com senha incorreta | HTTP 401 | Aprovado |
| Cinco falhas de login no mesmo IP | Bloqueio HTTP 429 com `Retry-After` | Aprovado |
| Login correto após falha anterior | Contador de falhas reiniciado | Aprovado |
| CRUD de tarefa | Criar, editar e excluir | Aprovado |
| Edição e exclusão de categoria | Categoria atualizada/removida; tarefas preservadas sem categoria | Aprovado |
| Validação de título vazio | HTTP 400 | Aprovado |
| Validação de data inexistente | HTTP 400 | Aprovado |
| Isolamento entre usuários | Nenhum dado compartilhado | Aprovado |
| Categoria inválida de outro usuário | HTTP 400 | Aprovado |
| Alteração do registro de outro usuário | HTTP 404 | Aprovado |
| Logout | Sessão invalidada | Aprovado |

## Verificações manuais da interface

- Cadastro e acesso em navegador
- Criação de categoria e tarefa associada
- Busca por palavra-chave
- Filtro de tarefas com prazo nos próximos sete dias e filtro de atrasadas
- Edição de categoria refletida na tarefa vinculada
- Layout em viewport de 390 px sem rolagem horizontal

Responsividade em celulares reais e validação com usuários ainda precisam ser feitas.

## Limitações de implantação

- O limite de login é por endereço IP e fica em memória; em ambientes com várias instâncias deve ser movido para armazenamento compartilhado.
- Atrás de proxy, `TRUST_PROXY=1` só deve ser habilitado quando o proxy confiável sobrescrever/anexar corretamente o cabeçalho `X-Forwarded-For`.
- O SQLite precisa de disco persistente e backups; a implantação atual deve usar uma única instância.

## Evidência

A suíte automatizada foi executada em 11 de dezembro de 2026 por meio de `npm test`; o teste de fluxo, validações e isolamento passou. As interações manuais acima foram verificadas na aplicação local.
