# Tarefa 21: Turno já encerrado (registro rápido)

**Concluída em 20/12/2026.** Código em `src/features/shift/` (`QuickShiftScreen`,
`useQuickShift`, `shiftRules`), com `shared/dateInput.ts` e
`shared/components/DateField.tsx`.

## Contexto

A tela T6 / F2.2, aberta pelo "+" (tarefa 18): um turno que já terminou e
não foi registrado ao vivo (fluxo 3 de `docs/04`). O repositório
(`shifts.createQuick`, tarefa 9) já existia.

## Decisões

| Decisão | Motivo |
|---|---|
| Dia em botões: Hoje, Ontem e os 5 dias antes ("Sex, 18/12"), com "Hoje" já marcado, mais "Outro dia" | O caso comum é o turno de hoje ou de ontem: um toque. "Outro dia" abre um campo "DD/MM/AAAA" para datas mais antigas |
| Data digitada pelo teclado numérico (`DateField`), sem calendário nativo | Mesmo motivo do `TimeField` (tarefa 20): sem biblioteca nativa nova. Data que não existe (31/02) não vale |
| Dia no futuro é recusado ("O dia não pode ser depois de hoje.") | É o registro de um turno que já terminou. `docs/` não fala disso; sem a regra, um dígito errado jogaria o turno num mês que ainda não chegou |
| "Hoje" é fixado ao abrir a tela | Os botões não mudam se a meia-noite passar com a tela aberta |
| Duração em dois campos lado a lado, Horas e Minutos; em branco conta como zero; minutos de 0 a 59; total > 0 | F2.2 ("horas e minutos", duração > 0). "2 h" sem minutos é comum |
| Sem limite máximo de duração | `docs/` não define; o aviso de 16 h (F2.1) é do turno ao vivo, em que o problema é esquecer de encerrar |
| "Quantos km você rodou?" com "O total do turno, não o km do painel."; obrigatório, zero aceito | F2.2: km rodados ≥ 0. A dica evita a confusão com o km do painel das telas de turno ao vivo |
| Valores por plataforma iguais aos do Encerrar turno (vazio ou zero não grava ganho) | Mesma regra (`toEarnings`), mesma tela para a mesma pergunta |
| Snapshot = preço e consumo da configuração no toque em "Salvar"; custo = `shiftFuelCostCents(km rodados, …)` | F2.3: "calculado ao encerrar **ou salvar**". Para um turno antigo, o preço atual é a melhor informação disponível |
| Sem hora de início e fim | `docs/09`: "o registro rápido salva sem horário de início e fim" |
| Erros só ao tocar em "Salvar" e somem ao mexer no campo | Igual às outras telas de registro |
| Evento `registro_rapido` com `platforms_count` | `docs/07`. Contagem, sem valores |

## Fora do escopo

- Abrir a tela já com o dia de um detalhe do Histórico (tarefa 29).
- Editar um registro rápido (tarefa 24; o repositório já tem `updateQuick`).

## Como foi verificado

- `__tests__/shiftRules.test.ts`: dias recentes (inclusive virando o mês),
  rótulos Hoje/Ontem, validação (dia obrigatório e não futuro, duração > 0,
  minutos até 59, horas ou minutos em branco, km obrigatório com zero
  aceito) e montagem do registro com snapshot e custo.
  `shared/__tests__/dateInput.test.ts`: máscara e leitura de "DD/MM/AAAA",
  inclusive 29/02 em ano bissexto e datas que não existem.
- No emulador (Pixel 9 Pro, Android 17): "Salvar" vazio mostra os erros de
  duração e km; "Outro dia" com 25/12/2026 é recusado; 10/12/2026, 8 h 30,
  180 km e Uber R$ 210,00 gravam um turno `rapido` sem início e fim, com 510
  min, snapshot 660 e 100, custo R$ 118,80 e o ganho de R$ 210,00.
- `yarn typecheck`, `yarn lint` e `yarn test` (254 testes) passaram.
