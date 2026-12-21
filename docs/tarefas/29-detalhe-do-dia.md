# Tarefa 29: Detalhe do dia

**Concluída em 21/12/2026.** Código em `src/features/dayDetail/` (`DayDetailScreen`,
`useDayDetail`, `dayDetailRules`), rota `DayDetail: { date }`. Mudanças em
`features/history/` (toque no dia e os dias só com abastecimento),
`shared/components/DayItem.tsx` (tocável), `features/today/TodayScreen.tsx`
(link "Ver registros do dia") e `formatLiters` em `shared/formatNumber.ts`.

## Contexto

T10: os números de um dia e a lista de tudo o que foi registrado nele, cada
item abrindo a tela de edição da tarefa 24. Até aqui, um turno rápido ou uma
despesa só podiam ser editados logo depois de criados.

## Decisões

| Decisão | Motivo |
|---|---|
| Topo igual ao de Hoje: `ProfitCard` ("Lucro do dia") e os mesmos indicadores (`todayIndicators`) | O mesmo dia aparece com os mesmos números em Hoje, no Histórico e aqui (F5) |
| Lista em três seções (Turnos, Despesas, Abastecimentos), cada uma só se tiver itens, na ordem do repositório (por horário) | Cada tipo tem informações diferentes. Seções vazias só ocupariam espaço |
| Turno: plataformas com ganho no título, "08:00 a 16:30 · 8 h 30 min · 120 km" ou "Registro rápido · …", e o faturamento. Turno aberto: "Turno em andamento", "Desde 08:00" e "—" | O que identifica o turno para a pessoa é a plataforma e o horário |
| Abastecimentos com a etiqueta "Fora do lucro" e uma frase explicando que o combustível sai pelo km dos turnos | C10 e C11: o abastecimento aparece para poder ser editado, sem parecer que foi descontado |
| Tocar num item abre a tela de edição (`shiftEditRoute`, `Expense`, `Refuel`). Excluir só por lá, com confirmação | Decidido em 21/12/2026. Arrastar para excluir é mais fácil de acionar sem querer |
| Sem "+" no Detalhe do dia | Decidido em 21/12/2026. O "+" do Histórico, com "Outro dia", já registra num dia passado. Preencher a data exigiria um parâmetro novo nas três telas de registro |
| Link "Ver registros do dia" no card de lucro de Hoje, abrindo o Detalhe de hoje | Decidido em 21/12/2026. Sem ele, os registros de hoje só se editavam passando pelo Histórico. Registrado em `docs/05` (T3) |
| C15: o Histórico lista também os dias só com abastecimento, com lucro zero e "Só abastecimento" | Sem a linha, um abastecimento num dia sem turno nem despesa não teria como ser aberto, editado ou excluído (C11). Os totais não mudam (C10) |
| Recarrega a cada foco. Se tudo for excluído, mostra "Nenhum registro neste dia." e continua aberta | Voltar sozinho para a tela anterior depois de uma exclusão confunde. A seta de voltar já está ali |
| Título no cabeçalho com a data ("Seg, 21/12"), com o mesmo `formatDayLabel` da lista | A data é o que identifica a tela |

## Fora do escopo

- Registrar a partir do Detalhe do dia, com a data preenchida.

## Como foi verificado

- `dayDetailRules.test.ts`:
  - turno ao vivo, rápido, em andamento e sem ganhos;
  - despesa e abastecimento;
  - lucro sem o abastecimento, dia só com abastecimento e dia vazio.
- `historyRules.test.ts`: dia só com abastecimento entra com lucro zero e, num dia com turno, vale o turno.
- `formatNumber.test.ts` (`formatLiters`).
- No emulador (Pixel 9 Pro, Android 17):
  - "Ver registros do dia" em Hoje abre "Seg, 21/12" com −R$ 74,44 e o turno "99 · 15:18 a 15:19 · 1 min · 99 km · R$ 300,00".
  - Tocar no turno abre "Editar turno", e voltar mostra o dia de novo.
  - Tocar no dia no Histórico também abre o Detalhe.
- `yarn typecheck`, `yarn lint` (só o aviso que já existia no `ChipSelector`) e
  `yarn test` passaram (339 testes).
