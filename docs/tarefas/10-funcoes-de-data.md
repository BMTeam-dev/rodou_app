# Tarefa 10: Funções de data

**Concluída em 20/12/2026.** Código em `src/shared/calendar.ts` (com
`src/shared/localDateTime.ts`, da tarefa 8).

## Contexto

Transformar "hoje", "esta semana" e "este mês" em intervalos de datas para
os repositórios (`listByDateRange`) e para as telas Hoje e Histórico (RG3,
F6).

## Decisões

| Decisão | Motivo |
|---|---|
| Tudo opera sobre `LocalDate` (`'AAAA-MM-DD'`), sem hora e sem fuso | A data local é decidida uma vez só, ao gravar (`toLocalIsoDate`, RG3). Depois disso, dia, semana e mês são só calendário |
| Contas com `Date.UTC`, usado apenas como calendário | Em UTC um dia tem sempre 24 h. Com a hora local, numa virada de horário de verão, "somar 1 dia" poderia cair no mesmo dia ou pular um. O Brasil não tem horário de verão hoje, mas a função não depende disso (há teste com a virada de 2018) |
| Semana de segunda a domingo, com `isoWeekday` (segunda = 1, domingo = 7) | F6. O `getDay()` do JavaScript começa no domingo, o que levaria a erros de um dia |
| Mês civil, do dia 1 ao último dia, com bissextos (`daysInMonth`) | F6 |
| `addMonths` para no último dia quando o dia não existe (31/jan + 1 mês = 28 ou 29/fev) | Evita "pular" para março |
| Navegação com `offsetWeek`/`offsetMonth(range, ±n)` | Botões de período anterior e seguinte do Histórico. "offset" e não "shift", porque no código `Shift` é turno |
| `DateRange` com `from` e `to` inclusivos | Igual ao `listByDateRange` dos repositórios (tarefa 9) e ao `BETWEEN` do SQLite |
| Data inválida (formato errado ou dia inexistente, como `2026-02-30`) gera erro em vez de resultado | `Date` "conserta" 30/fev para 2/mar sem avisar; um erro silencioso de data viraria um lucro no dia errado |
| `today(now?)` com `now` injetável | Os testes fixam o instante; a tela Hoje usa sem argumento |
| Tipos `LocalDate` e `LocalDateTime` movidos de `services/database/models.ts` para `shared/localDateTime.ts` (o `models.ts` reexporta) | `shared/` não pode importar de `services/` (CLAUDE.md), e as funções de calendário precisam do tipo |

## Fora do escopo

- Rótulos de exibição ("14 a 20 de dez", "dezembro de 2026"): entram com a tela do Histórico.
- O "dia" de um turno já é gravado pelo repositório (tarefa 9) a partir do início; aqui só ficam as funções de calendário.

## Como foi verificado

- `src/shared/__tests__/calendar.test.ts` (44 testes): hoje local x UTC, datas inválidas, viradas de mês e de ano, 29 de fevereiro e anos de século (1900, 2000), horário de verão de 2018, semana a partir de qualquer dia, semana cruzando o ano, navegação, lista de dias e período invertido.
- `yarn typecheck`, `yarn lint` e `yarn test` (118 testes) passaram.
- Não foi testado no emulador: são funções puras de `Date.UTC`, sem API nativa.
