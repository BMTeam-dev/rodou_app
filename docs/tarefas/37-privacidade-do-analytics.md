# Tarefa 37: Privacidade do analytics

**Código e conferência no aparelho concluídos em 22/12/2026.** Falta 👤 ver os eventos no DebugView do console. Código em:
- `src/services/analytics/analytics.service.ts` e o teste ao lado;
- `firebase.json` e `android/app/src/main/AndroidManifest.xml`;
- mensagens de erro em `domain/calculations/`, `shared/calendar.ts` e `services/backup/`;
- `docs/11-eventos-analytics.md`: eventos, valores e fluxos.

## Contexto

Conferir que nada financeiro ou pessoal sai do aparelho (RG6, C5). Os eventos já estavam limpos. Os problemas estavam em volta deles.

## O que faltava

| Problema | Correção |
|---|---|
| O app pedia três permissões de publicidade, trazidas pelo Firebase Analytics, e coletava o ID de publicidade | Permissões removidas no manifesto e coleta desligada em `firebase.json` (C18) |
| Erros dos cálculos levavam o número na mensagem ("valor pago precisa ser maior que zero: ..."), e ela pode ir para o Crashlytics | Mensagens sem valores, com teste |
| Erros ao abrir um backup podiam levar o caminho e o nome do arquivo | Só a etapa e o código do erro (`ENOENT`...) |
| A primeira tela não gerava `screen_view`: quem abria em Hoje e saía não era contado | Registrada em `onReady` (`App.tsx`) |

## Decisões

| Decisão | Motivo |
|---|---|
| O service monta os parâmetros campo a campo, em vez de repassar o objeto | Um campo a mais vindo da tela não chega ao Firebase, mesmo que o TypeScript deixe passar |
| O teste confere todas as funções do service e falha se uma ficar fora da lista | Um evento novo obriga a decidir o que ele leva |
| Tirar os valores na origem do erro, e não num filtro em `recordError` | O React Native Firebase registra sozinho os erros não tratados, com a mensagem original. Um filtro nosso não pegaria esses |
| Desligar também o `ANDROID_ID` e o uso para anúncios | C5: a medição é pelo ID de instalação do Firebase. Esses dados não servem para nada aqui e complicariam o formulário da Play Store |
| Desligar o `screen_view` automático | Ele registra a tela nativa (`MainActivity`), que é sempre a mesma |

## Pendente

- 👤 Ativar o Analytics no console (tarefa 6) e ver os eventos no DebugView.
- 👤 Cadastrar os parâmetros como dimensões personalizadas (docs/11).
- Envio de um erro de teste ao Crashlytics: tarefa 40, porque não funciona em debug.

## Como foi verificado

- `yarn typecheck`, `yarn lint` (só o aviso que já existia no `ChipSelector`) e `yarn test` passaram (393 testes).
- Manifesto final da build de debug: sem as três permissões e com as coletas desligadas.
- Num emulador temporário, com o log do Firebase ligado, os 12 eventos e o `screen_view` foram disparados pela interface. Cada um levou só os parâmetros de docs/11, com valores em dinheiro, km e meta preenchidos nas telas. O Firebase aceitou o envio (código 204).
- Editar uma despesa não gerou evento. `backup_importado` só saiu depois de "Substituir".
- Não conferido no aparelho: os textos dos erros de backup, porque o Crashlytics não envia em debug.
