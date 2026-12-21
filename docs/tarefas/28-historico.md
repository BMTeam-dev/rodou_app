# Tarefa 28: Histórico

**Concluída em 21/12/2026.** Código em `src/features/history/` (`HistoryScreen`,
`useHistory`, `historyRules`), `src/shared/components/GoalBar.tsx` (BarraMeta),
`src/shared/components/DayItem.tsx` (ItemDia) e `formatDuration` em
`src/shared/formatNumber.ts`.

## Contexto

T9 / F6: abas Semana e Mês com navegação pelos períodos, o resumo do
período, a meta do mês e a lista de dias. As contas são o `summarizePeriod`
e o `goalProgress` da tarefa 13. Junto com esta tarefa, a S10 foi aprovada
como **C14** (custo fixo do histórico pela configuração atual).

## Decisões

| Decisão | Motivo |
|---|---|
| C14: o custo fixo de todos os dias, inclusive dos meses passados, vem da configuração atual. "Como calculamos" ganhou a frase que avisa | Decidido em 21/12/2026. Não muda o banco e o custo fixo muda raramente. Guardar o custo fixo de cada mês continua possível depois: a migração usaria a configuração atual como valor dos meses anteriores |
| Abas com `SegmentedButtons` (Semana aberta por padrão). Trocar de aba volta ao período atual | A semana é o período mais usado no dia a dia. "Semana passada" não tem equivalente óbvio no mês |
| Seletor `‹ período ›`: a seta para a frente fica desativada no período atual; para trás, sem limite. Um período sem registros mostra "Nenhum registro nesta semana/neste mês." | F6: o MVP guarda tudo. Limitar ao primeiro registro exigiria uma consulta nova, sem ganho real. Decidido em 21/12/2026 |
| Rótulos: "21 a 27 de dez", "30 de nov a 6 de dez", "28 de dez de 2026 a 3 de jan" (ano só fora do ano atual) e "Dezembro de 2026" | Curto o bastante para caber entre as setas. Montados na mão pelo mesmo motivo do `formatCents` |
| Resumo: `ProfitCard` ("Lucro da semana/do mês") e grade com faturamento, custos, horas, km e ganho médio por hora | Itens de F6. O custo por km não entra porque F6 não o lista |
| Ganho médio por hora = lucro total ÷ horas totais, não a média dos dias | Já era a regra do `summarizePeriod` (tarefa 13): um dia de 1 hora não pode pesar o mesmo que um de 10 |
| `GoalBar` só na aba Mês e só com meta: meta à direita, barra, lucro do mês e "Faltam R$ X" ou "Meta batida!". Um mês no prejuízo mostra a barra vazia, mas o trilho continua visível | F6 e `docs/05`. A barra vai de 0 a 1 (`goalProgress`), então o "faltam" soma o prejuízo (−R$ 74 com meta de R$ 800 = faltam R$ 874) |
| Lista de dias (`DayItem`) do mais recente para o mais antigo, só com os dias que têm turno ou despesa. Um dia só com despesa mostra "Sem turno" no lugar das horas | O que a pessoa procura primeiro é o dia mais recente. Dias sem nada não acrescentam informação |
| Os dias da lista ainda não são tocáveis | O Detalhe do dia é a tarefa 29, que liga o toque. Decidido em 21/12/2026. A tarefa 29 ligou o toque e passou a incluir os dias só com abastecimento (C15) |
| Abastecimentos não aparecem na lista nem no resumo | Não entram no lucro (C10). Vão aparecer no Detalhe do dia (C11) |
| `GoalBar` e `DayItem` em `shared/components/` recebem só números e textos prontos | `shared/` não importa de `domain/` (`CLAUDE.md`). Eles também servem para o Detalhe do dia |
| Recarrega ao ganhar foco e a cada troca de aba ou de período (o `useFocusEffect` depende do período). As abas e o seletor ficam visíveis enquanto o conteúdo carrega | Editar ou excluir atualiza os totais (`docs/09`). Uma resposta atrasada não sobrescreve outra mais nova (`latestLoad`) |

## Fora do escopo

- Tocar num dia para abrir o Detalhe do dia (feito na tarefa 29).
- Guardar o custo fixo de cada mês (ver C14).

## Como foi verificado

- `historyRules.test.ts`:
  - período atual, anterior e seguinte (semana e mês), sem avançar além do atual;
  - rótulos no mesmo mês, entre meses, entre anos e fora do ano atual;
  - resumo a partir do `summarizePeriod`, com o ganho por hora pelo total;
  - lista do mais recente para o mais antigo, com "sem horas" num dia só com despesa.
- `formatNumber.test.ts` (`formatDuration`) e `howWeCalculateContent.test.ts`.
- No emulador (Pixel 9 Pro, Android 17), com os dados de teste do aparelho:
  - A semana de 21 a 27 de dez mostra −R$ 74,44 e bate com o banco: R$ 300,00 − R$ 330,00 de combustível − R$ 1.200 ÷ 27.
  - A seta para a frente fica desativada no período atual.
  - A aba Mês mostra a meta de R$ 800,00 com "Faltam R$ 874,44".
  - Voltar para novembro mostra "Nenhum registro neste mês.".
  - O trilho da barra ficava invisível com a barra vazia. Corrigido e conferido.
- `yarn typecheck`, `yarn lint` (só o aviso que já existia no `ChipSelector`) e
  `yarn test` passaram (328 testes).
