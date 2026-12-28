# Tarefa 26: Tela Hoje

**Concluída em 21/12/2026.** Código em `src/features/today/` (`TodayScreen`,
`useToday`, `todayRules`) e `src/shared/formatNumber.ts`.

## Contexto

T3 / F5: o lucro líquido do dia em destaque, os indicadores, o estado do
turno com o botão iniciar/encerrar e o estado vazio num dia sem turno. As
contas são o `summarizeDay` da tarefa 13. Junto com esta tarefa, a S9 foi
aprovada como **C13** (turno em andamento já desconta o custo fixo).

## Decisões

| Decisão | Motivo |
|---|---|
| De cima para baixo: o turno (faixa "Turno em andamento desde…" com "Encerrar turno", ou o botão "Iniciar turno"), o `ProfitCard` e a grade com os 5 indicadores | O botão de turno é a ação mais frequente da tela (fluxo 2), e o lucro fica logo abaixo, sem rolar |
| Indicadores em duas colunas, na ordem de F5: faturamento, custos, ganho por hora, km rodados e custo por km | `docs/03` (F5). **Mudou em 24/12/2026 (C20): a duração do turno também aparece, são 6 indicadores.** Antes: horas não entram: F5 não pede, e o ganho por hora já depende delas |
| Estado vazio só sem turno **e** sem despesa. Um dia só com despesa mostra o card (−R$ 20) com "—" no ganho por hora e no custo por km | Caso "Sem turno" de `docs/09`. O estado vazio esconderia um prejuízo que já existe. Decidido em 21/12/2026 |
| **Mudou em 24/12/2026 (C22): sem lucro até encerrar, só a mensagem com o custo fixo.** Antes, turno em andamento: o lucro já mostra −custo fixo (C13), com o aviso "Os ganhos e o combustível entram quando você encerrar o turno." | Sem o aviso, um lucro negativo logo depois de "Iniciar turno" parece erro |
| Um turno em andamento que começou em outro dia (passou da meia-noite) continua na faixa, com o dia ("desde Dom, 20/12 às 22:00") e "Ele entra no lucro de Dom, 20/12." | RG3: o turno é do dia em que começou, então não entra no lucro de hoje. Mesmo assim, ele precisa continuar fácil de encerrar |
| Botão "Corrigir" na faixa do turno, que abre o `EditShift` (tarefa 24) | Atalho para o erro mais comum, o km inicial digitado errado, antes de existir o Detalhe do dia (tarefa 29). Decidido em 21/12/2026 |
| O link "Como calculamos" fica para a tarefa 27 | Assim a 26 não mostra um link que leva a lugar nenhum. Decidido em 21/12/2026 |
| Recarrega ao ganhar foco (volta de qualquer registro) e quando o app volta ao primeiro plano, recalculando "hoje" a cada carga | "Atualiza ao voltar de qualquer registro" (tarefa 26). Com o app aberto desde ontem, a tela mudaria de dia só ao voltar ao app |
| Uma resposta de carga atrasada não sobrescreve outra mais nova (`latestLoad`) | Foco e volta ao primeiro plano podem disparar duas cargas quase juntas |
| `formatInteger` / `formatKm` em `shared/formatNumber.ts` ("1.200 km"), montados na mão | Mesmo motivo do `formatCents`: o `Intl` do Hermes e o do Node diferem. O Histórico (tarefa 28) usa o mesmo |
| Erro ao carregar: estado de erro com "Tentar de novo" | A tela é a raiz do app. Não tem "voltar" que resolva |

## Fora do escopo

- O link "Como calculamos" (tarefa 27, já ligado ao card).
- A meta do mês (`BarraMeta`), que fica no Histórico (tarefa 28).

## Observação

Só em desenvolvimento (`__DEV__`), o card do turno em andamento tem o botão
"Simular duração (debug)": a pessoa informa há quanto tempo o turno começou e
o início é recuado no banco (`updateOpen`). Serve para testar o ganho por hora
sem esperar. Num build de release o botão não aparece.

## Como foi verificado

- `todayRules.test.ts`:
  - estado vazio só sem turno e sem despesa;
  - dia só com despesa (−R$ 20, sem custo fixo);
  - turno em andamento com −custo fixo (C13);
  - dia básico;
  - os 5 indicadores formatados, com `null` quando divide por zero;
  - o texto "desde…" de hoje e de outro dia.
- `formatNumber.test.ts`.
- No emulador (Pixel 9 Pro, Android 17), com os dados de teste que já
  estavam no aparelho:
  - O lucro de −R$ 471,97 bate com o banco: custo fixo de R$ 850,00 ÷ 22 + R$ 422,22 + R$ 11,11 de combustível. Os 39 km também batem, e o ganho por hora aparece como "—" porque os turnos têm 0 minutos.
  - "Iniciar turno" mostra a faixa "Turno em andamento desde 15:13" e o aviso no card.
  - "Corrigir" abre a edição preenchida. Mudar o km inicial para 45 grava no banco.
  - "Excluir" pede confirmação e remove o turno, e a tela volta ao botão "Iniciar turno".
- Não testado no emulador: o estado vazio, que exigiria apagar os dados de
  teste do aparelho (os testes unitários cobrem esse caso).
- `yarn typecheck`, `yarn lint` (só o aviso que já existia no `ChipSelector`) e
  `yarn test` passaram (310 testes).
