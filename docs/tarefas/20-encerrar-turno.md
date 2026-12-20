# Tarefa 20: Encerrar turno

**Concluída em 20/12/2026.** Código em `src/features/shift/` (`CloseShiftScreen`,
`useCloseShift`, `shiftRules`), com `shared/clockTime.ts` e
`shared/components/TimeField.tsx`.

## Contexto

A tela T5 / F2.1: km final e quanto a pessoa fez em cada plataforma, depois
"Salvar" (fluxo 2 de `docs/04`). Grava o snapshot de preço e consumo e o
custo de combustível (F2.3). O repositório (`shifts.close`, tarefa 9) e o
cálculo (`shiftFuelCostCents`, tarefa 13) já existiam.

## Decisões

| Decisão | Motivo |
|---|---|
| Topo da tela: "Começou Dom, 20/12 às 16:59, com 45210 km." | A pessoa confere de qual turno se trata e tem o km inicial à vista para digitar o final |
| km final focado ao abrir; sem pré-preenchimento | Não há valor bom para sugerir: o km final é sempre novo |
| Um campo de dinheiro por plataforma da configuração, na ordem da configuração, sob "Quanto você fez em cada app?", com "Deixe em branco o app em que não trabalhou." | F2.1. A pergunta segue o tom de `docs/05` ("Quanto você fez na Uber?") sem ter que acertar "na/no" para cada app |
| Campo vazio ou zero = não grava ganho para aquela plataforma; total zero é permitido | F2.1 aceita faturamento total zero. Gravar uma linha de R$ 0,00 não muda nenhum cálculo e só poluiria a edição (tarefa 24), que mostra todas as plataformas de qualquer forma |
| km final menor que o inicial: mensagem no campo, com o km inicial ("…menor que o inicial (45210 km).") | F2.1 e `docs/09`. O repositório também recusa (`END_KM_BELOW_START`), e esse erro cai na mesma mensagem |
| Snapshot = preço e consumo da configuração **no toque em "Salvar"**; custo = `shiftFuelCostCents(km rodados, preço, consumo)` | F2.3 e caso "Snapshot" de `docs/09`. Regra pura em `buildCloseInput`, com teste |
| Hora de fim = toque em "Salvar" | F2.1: hora automática |
| Mais de 16 h (estritamente): diálogo "Você esqueceu de encerrar o turno?" com "Encerrar agora" e "Ajustar hora" | F2.1. Tocar fora do diálogo só fecha, sem escolher nada; por isso é um `Dialog` próprio e não o `ConfirmDialog`, em que fechar equivale a cancelar |
| Ajustar a hora: chips com os dias do início até hoje ("Sex, 18/12") e um campo "HH:MM" digitado pelo teclado numérico, sem seletor nativo | Nenhuma biblioteca nova (um seletor nativo exigiria dependência nativa e rebuild). Quatro toques no teclado já usado no resto da tela. O dia começa marcado no dia do início, o caso mais comum |
| Hora ajustada: precisa ser depois do início e não depois de agora; não pergunta de novo sobre as 16 h | A pessoa escolheu a hora explicitamente. O repositório recusa fim antes do início (`END_BEFORE_START`) como última barreira |
| Ao mostrar a seção de ajuste, a tela rola até ela | Num celular menor ela aparece abaixo da área visível |
| Evento `turno_encerrado` com `platforms_count` = plataformas com valor | `docs/07`. Contagem, sem valores |
| Sem turno em andamento (ex: encerrado em outro lugar): "Nenhum turno em andamento" e "Voltar" | Também cobre o `SHIFT_NOT_OPEN` do repositório |
| Tela Hoje provisória: o botão alterna entre "Iniciar turno" e "Encerrar turno", mostra "Turno em andamento desde HH:MM" e recarrega ao voltar | Para T4 e T5 serem usáveis até a tarefa 26 |
| `shared/clockTime.ts` (máscara e leitura de "HH:MM", `formatClock`, `atLocalTime`, `formatDayLabel`) e `TimeField` em `shared/` | Edição de turno (tarefa 24) e tela Hoje (26) usam o mesmo |

## Fora do escopo

- A tela Hoje com lucro, indicadores e estado vazio (tarefa 26). Hoje ela
  mostra só a hora ("desde 08:00"), sem o dia, mesmo para um turno de
  outro dia; a tarefa 26 deve mostrar o dia quando não for hoje.
- Editar um turno já encerrado (tarefa 24).

## Como foi verificado

- `__tests__/shiftRules.test.ts` (21 testes): km final obrigatório e ≥
  inicial, limite das 16 h (16 h exatas não pedem), hora ajustada (antes do
  início, igual ao início, no futuro, válida), ganhos só com valor e na ordem
  da configuração, snapshot e custo de combustível. `clockTime.test.ts`:
  máscara, leitura e formatação de hora e dia.
- No emulador (Pixel 9 Pro, Android 17), configuração com gasolina a R$ 6,60
  e 10 km/l, só Uber:
  - km 45000 com início 45210: mensagem de bloqueio.
  - km 45410 e Uber R$ 250,00: turno gravado com 200 km, snapshot 660 e 100,
    custo R$ 132,00 e um ganho de R$ 250,00; a tela Hoje volta a mostrar
    "Iniciar turno".
  - "Iniciar turno" seguinte veio com 45410 pré-preenchido (pendência da
    tarefa 19).
  - Turno com início alterado no banco para dois dias antes: o diálogo das
    16 h aparece; "Ajustar hora" mostra Sex, Sáb e Dom; 07:00 de sexta
    (antes do início, 08:00) é recusado; 18:30 grava 630 min, 190 km e
    R$ 125,40, sem ganhos (total zero).
- Não conferido no aparelho: o caminho "Encerrar agora" do diálogo (mesmo
  código do salvar normal, com a hora atual).
- `yarn typecheck`, `yarn lint` e `yarn test` (240 testes) passaram.
