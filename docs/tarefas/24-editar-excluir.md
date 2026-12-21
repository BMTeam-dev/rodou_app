# Tarefa 24: Editar e excluir registros

**Concluída em 21/12/2026.** Código em `src/features/shift/` (`EditShiftScreen`,
`useEditShift`, `shiftEditRules`, e o `QuickShift` em modo edição),
`src/features/refuel/` e `src/features/expenses/` (modo edição), e
`src/features/records/` (`DeleteRecordButton`, `useRecordRemoval`,
`RecordUnavailable`, `editRoutes`).

## Contexto

RG5: todo registro pode ser editado e excluído, e excluir pede confirmação.
F2.3: ao editar o km de um turno, o custo é recalculado com o snapshot de
preço e consumo do próprio turno. A entrada para essas telas é o Detalhe do
dia (tarefa 29), que ainda não existe; aqui ficam as telas e as regras.

Decisões de produto tomadas junto com esta tarefa (`docs/10`):

- **C11:** o Detalhe do dia lista também os abastecimentos, marcados como
  fora do lucro. Sem isso, um abastecimento não teria onde ser editado.
- **C12:** editar ou excluir um abastecimento não muda o preço do
  combustível. Fecha o ponto deixado em aberto na tarefa 22.

## Decisões

| Decisão | Motivo |
|---|---|
| Feita antes do Detalhe do dia (29), que só vai listar e abrir estas telas | Decidido em 21/12/2026. A 29 fica menor, e as regras de edição já chegam testadas |
| Despesa, abastecimento e registro rápido reaproveitam a tela de cadastro: com o id nos parâmetros (`{ expenseId }`, `{ refuelId }`, `{ shiftId }`), carregam o registro e salvam com `update` | Os campos e as validações são os mesmos do cadastro. Uma tela só evita que as duas versões se afastem. O título muda para "Editar …" |
| Turno ao vivo tem uma tela própria, `EditShift` | Nenhuma tela de cadastro tem início, fim, km inicial e final juntos: o turno ao vivo é registrado em dois momentos (T4 e T5) |
| Turno em andamento: edita só o início (dia e hora) e o km inicial. O fim continua sendo do "Encerrar turno" | É o que `updateOpen` aceita (tarefa 9). Editar o fim seria encerrar o turno por outro caminho, sem a checagem de 16 h |
| `shiftEditRoute(shift)` em `records/editRoutes.ts` escolhe a tela pelo tipo do turno | Quem lista os turnos (tarefa 29) não precisa saber qual tela edita qual tipo |
| Custo do turno editado = `shiftFuelCostCents` com o **snapshot do turno** (`snapshotFuelCostCents`), nunca com a configuração atual | F2.3 e caso "Snapshot" de `docs/09`. Turno encerrado sem snapshot é erro de dados e não é salvo |
| A edição mostra as plataformas da configuração **mais** as que já têm valor no turno | Uma plataforma tirada em Ajustes some dos turnos novos, mas o turno antigo mantém o valor. Sem o campo, salvar apagaria o ganho sem aviso |
| Fim do turno ao vivo escolhido entre o dia do início e o seguinte (mais o fim gravado, se for outro), com a hora no `TimeField` | Cobre o turno que passa da meia-noite com dois toques. O fim gravado entra na lista para um turno de vários dias continuar editável. Mudar o dia do início leva o fim para o mesmo dia se ele sair da lista |
| Na edição nada pode ficar no futuro, e o fim tem que ser depois do início | As mesmas regras do cadastro (F2.1 e `validatePastDate`). Um turno longo editado não pergunta "esqueceu de encerrar?": a pessoa está corrigindo o horário de propósito |
| `DayPicker` e `DateField` aceitam um valor inicial. Um dia recente abre marcado no botão; um dia antigo abre em "Outro dia" com a data preenchida | A edição precisa abrir com o dia gravado. Tocar de novo no botão já marcado não apaga mais a data digitada (corrigido também para o cadastro) |
| "Excluir" é um botão de texto vermelho abaixo do "Salvar", que abre o `ConfirmDialog` | RG5. Uma ação principal por tela (`docs/05`), e a exclusão fica longe do toque rápido no "Salvar" |
| Excluir um registro que já não existe (`NOT_FOUND`) conta como sucesso; abrir a edição de um registro que já não existe mostra "Registro não encontrado" | Pode acontecer com duas telas abertas. O resultado é o que a pessoa queria |
| Nenhum evento de analytics na edição e na exclusão | O `docs/07` não prevê nenhum, e os eventos de registro medem uso (H2). Contar edições como registros inflaria a métrica |
| Abastecimento editado volta direto, sem a mensagem de preço. Aparece o aviso "Corrigir este abastecimento não muda o preço do combustível." | C12. Sem o aviso, a pessoa esperaria que o preço mudasse, como no cadastro |

## Fora do escopo

- Listar os registros e abrir estas telas (Detalhe do dia, tarefa 29). Até
  lá, as telas de edição não têm entrada no app.
- Atualizar os totais de Hoje e do Histórico depois de editar (tarefas 26 e
  28 calculam ao focar a tela, então já pegam a mudança).

## Como foi verificado

- Testes novos:
  - `shiftEditRules.test.ts`: plataformas da edição, custo pelo snapshot (nunca pela configuração), validação do turno em andamento e do encerrado (início, fim, meia-noite, km), opções de dia do fim e montagem das entradas.
  - `expenseRules` e `refuelRules`: formulário preenchido com o registro, que volta igual ao salvar.
  - `dateInput`, `dayChoice` e `clockTime`: os helpers de preenchimento.
- Os repositórios já tinham testes de `update*` e `remove` (tarefa 9), inclusive a exclusão em cascata dos ganhos.
- `yarn typecheck`, `yarn lint` (só o aviso que já existia no `ChipSelector`) e `yarn test` passaram (301 testes).
