# Tarefas 13 e 14: Cálculos de lucro e testes obrigatórios

**Concluídas em 20/12/2026.** Código em `src/domain/calculations/`, testes
em `src/domain/calculations/__tests__/`.

## Contexto

As fórmulas de `docs/03` (F2.3, F5 e F6) como funções puras em centavos,
usadas pelas telas de turno, Hoje e Histórico. A tarefa 14 (casos
obrigatórios de `docs/09`) foi feita junto, porque o `CLAUDE.md` exige teste
para todo cálculo.

## Decisão de produto

- **S4 aprovada como C7** (`docs/10`): custo fixo diário =
  `custo_fixo_mensal ÷ dias_planejados_mes`, só em dias com ao menos 1
  turno. Se a pessoa pular "dias planejados" no onboarding, o divisor é 26.
  O banco continua gravando `null` (não informado) e o padrão fica no
  cálculo (`DEFAULT_PLANNED_DAYS_PER_MONTH`), para que um "26" escolhido e um
  "26" padrão continuem distinguíveis em Ajustes.

## Decisões técnicas

| Decisão | Motivo |
|---|---|
| Arquivos: `rounding.ts`, `fuelCost.ts` (F2.3), `daySummary.ts` (F5), `periodSummary.ts` (F6 e meta) | Um arquivo por fórmula de `docs/03`, cada um com seu teste |
| Toda divisão passa por `divideRounded(numerador, divisor)`, só com inteiros: monta o numerador inteiro e divide uma vez, usando `%` | `docs/06` pede precisão decimal no meio e arredondamento só no fim. Com inteiros a conta é exata (sem `0,1 + 0,2`). Recusa decimal e valor acima de `Number.MAX_SAFE_INTEGER` com erro, em vez de arredondar errado em silêncio |
| "Meio para cima" num negativo vai para longe do zero (-12,5 → -13) | Só o ganho por hora pode ser negativo. Assim um prejuízo de R$ 70 por 10 h arredonda igual a um lucro de R$ 70 por 10 h, com o sinal trocado. O `Math.round` do JS faria -12,5 → -12 |
| F2.3: `km × preço × 10 ÷ consumo_décimos` | O consumo chega em décimos, como no banco (`docs/tarefas/08`). O resultado arredondado é o que vai para `custo_combustivel_centavos` do turno |
| O dia soma o `fuelCostCents` gravado em cada turno, nunca recalcula com o preço atual | Snapshot de F2.3: mudar o preço em Ajustes não altera turnos já salvos (caso "Snapshot" de `docs/09`) |
| As funções recebem tipos mínimos (`ShiftFigures`, `ExpenseFigures`, `FixedCostSettings`), que `Shift`, `Expense` e `AppConfig` dos repositórios já satisfazem | `domain/` não importa de `services/`; a tela passa as listas do repositório direto, sem conversão (conferido com o `tsc`) |
| Abastecimento não é parâmetro de nenhum cálculo | F3/S6: o combustível já está no custo do turno. Não ter o parâmetro garante que ninguém soma por engano |
| **Mudou em 24/12/2026 (C22): o custo fixo sai ao encerrar o primeiro turno.** Antes: turno em andamento conta como dia trabalhado: o custo fixo do dia já aparece, e km, horas e ganhos dele contam 0 até encerrar | F5 diz "dias com ao menos 1 turno", e o turno em andamento é um turno do dia. Na tela Hoje isso mostra o lucro "andando" a partir de −custo fixo. Registrado como S9 e aprovado como **C13** em 21/12/2026 (tarefa 26) |
| Divisão por zero devolve `null` | RG4: a tela mostra `—` com o `Indicator` (`NO_VALUE`, tarefa 11) |
| Ganho por hora em centavos por hora: `lucro × 60 ÷ minutos` | A duração é gravada em minutos; multiplicar antes de dividir mantém tudo inteiro |
| Período (F6) = soma dos `DaySummary`, com o custo fixo arredondado dia a dia | `docs/09`: "o lucro da semana e do mês é igual à soma dos lucros diários". Calcular o custo fixo do mês de uma vez daria centavos de diferença da lista de dias |
| Ganho por hora e custo por km do período = totais ÷ totais, não média dos dias | Um dia de 1 h não pode pesar o mesmo que um de 10 h |
| `summarizePeriod` lista só os dias com turno ou despesa, em ordem crescente, e ignora registros fora do período | É a lista de dias do Histórico; a tela inverte a ordem se precisar |
| `goalProgress`: `ratio` de 0 a 1 (prejuízo = 0, meta batida = 1), `remainingCents` ≥ 0 e `reached` | O que a `BarraMeta` precisa. Com prejuízo, o que falta é maior que a meta, e é isso que aparece |

## Fora do escopo

- **Preço por abastecimento** (F3, `valor_pago ÷ quantidade`): entra com a
  tela de abastecimento (tarefa 22), também em `domain/calculations`.
- **Custo fixo no histórico usa a configuração atual.** Se a pessoa mudar o
  custo fixo ou os dias planejados, os meses passados são recalculados com o
  valor novo (o turno guarda snapshot de combustível, mas não de custo
  fixo). Registrado como S10 e aprovado como **C14** em 21/12/2026 (tarefa 28).
- Formatação de horas ("8h30") e dos indicadores: entra com a tela Hoje.

## Como foi verificado

- `requiredCases.test.ts`: os 8 casos obrigatórios de `docs/09`, um teste
  por linha da tabela.
- `rounding.test.ts`, `fuelCost.test.ts`, `daySummary.test.ts`,
  `periodSummary.test.ts` (35 testes): meio para cima com positivo e
  negativo, consumo com decimal, GNV, turno em andamento, registro rápido
  sem km, dia vazio, período com dia só de despesa, registros fora do
  período, meta batida, ultrapassada e com prejuízo.
- Os tipos dos repositórios encaixam nas funções (checagem temporária com o
  `tsc`, não commitada).
- `yarn typecheck`, `yarn lint` e `yarn test` (198 testes) passaram.
- Não foi testado no emulador: são funções puras, sem API nativa.
