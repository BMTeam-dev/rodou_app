# Tarefa 19: Iniciar turno

**Concluída em 20/12/2026.** Código em `src/features/shift/` (`StartShiftScreen`,
`useStartShift`, `shiftRules`).

## Contexto

A tela T4 / F2.1: o motorista confirma ou ajusta o km do painel e toca em
"Começar" (fluxo 2 de `docs/04`). O repositório da tarefa 9 já tinha
`getLastEndKm` e `start`, que recusa um segundo turno em andamento.

## Decisões

| Decisão | Motivo |
|---|---|
| **Mudou em 24/12/2026 (C23): a tela também pergunta o preço do combustível no dia.** Antes: uma pergunta só, "Qual o km do painel agora?", com o km já preenchido pelo último km final | F2.1. No caso comum a pessoa só confere e toca em "Começar" |
| Quando não há turno anterior, o campo vem vazio e já focado, com o teclado aberto; quando vem preenchido, não abre o teclado | Sem km anterior, digitar é a única coisa a fazer. Com o km preenchido, o teclado só cobriria o botão |
| O campo só aparece depois de carregar o km anterior | Se aparecesse vazio, o valor carregado poderia chegar depois e apagar o que a pessoa já estava digitando |
| A hora de início é a do toque em "Começar", com o aviso "A hora de início é marcada quando você tocar em Começar." | F2.1: hora automática. O aviso evita que a pessoa ache que precisa informar a hora |
| Turno já em andamento: a tela mostra "Já tem um turno em andamento" e um botão "Voltar", em vez do formulário | F2.1 e `docs/09`: não é possível iniciar um segundo turno. Mostrar o aviso já ao abrir, e não só depois de digitar o km, poupa trabalho. Se dois toques passarem juntos pela checagem, o erro `SHIFT_ALREADY_OPEN` do banco leva à mesma tela |
| km menor que o último km final é aceito | `docs/` só exige km final ≥ km inicial dentro do mesmo turno. Odômetro trocado ou outro veículo são casos reais; bloquear exigiria uma regra que não existe |
| Sem limite de km além do campo (até 7 dígitos) | Não há regra de máximo em `docs/` |
| Evento `turno_iniciado` depois de gravar | `docs/07`. Sem parâmetros |
| Botão provisório "Iniciar turno" na tela Hoje | Para a tela ser usável antes da tarefa 26, que faz a tela Hoje completa (estado do turno, encerrar, lucro) e substitui este botão |
| Falha inesperada ao carregar ou salvar: mensagem curta e o erro vai para o Crashlytics | Igual ao onboarding (tarefa 16); erros de regra (`RecordError`) não vão para o Crashlytics porque não são falhas |

## Fora do escopo

- Encerrar o turno (tarefa 20) e mostrar "Turno em andamento desde HH:MM" na
  tela Hoje (tarefa 26).
- Corrigir início e km de um turno em andamento: o repositório já tem
  `updateOpen`; a tela entra com a edição (tarefa 24).

## Como foi verificado

- `__tests__/shiftRules.test.ts`: km obrigatório, zero aceito. O km
  pré-preenchido (`getLastEndKm`) e o bloqueio do segundo turno já tinham
  teste no repositório (tarefa 9).
- No emulador (Pixel 9 Pro, Android 17): sem turno anterior, o campo abre
  vazio e focado; "Começar" sem km mostra "Informe o km do painel."; com
  45210, volta para Hoje e grava o turno com data, hora de início local e km
  certos (`2026-12-20|ao_vivo|2026-12-20T16:59:40-03:00||45210`); abrir
  "Iniciar turno" de novo mostra "Já tem um turno em andamento".
- Não conferido no aparelho: o km pré-preenchido, que depende de encerrar um
  turno (tarefa 20). O turno de teste continua aberto no emulador.
- `yarn typecheck`, `yarn lint` e `yarn test` (219 testes) passaram.
