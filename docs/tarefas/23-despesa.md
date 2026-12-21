# Tarefa 23: Despesa

**Concluída em 21/12/2026.** Código em `src/features/expenses/` (`ExpenseScreen`,
`useExpense`, `expenseRules`, `expenseCategories`), usando o repositório
`expenses` já existente (tarefa 9).

## Contexto

A tela T8 / F4, aberta pelo "+" (tarefa 18), segue o fluxo 5 de `docs/04`:
valor, categoria, descrição opcional e data (padrão hoje). A despesa entra no
lucro do dia da sua data (já coberto por `summarizeDay`, tarefa 13).

## Decisões

| Decisão | Motivo |
|---|---|
| Ordem dos campos: valor (focado ao abrir), categoria, descrição (opcional), dia | Ordem de `docs/05` e do fluxo 5. Valor e categoria são os obrigatórios; o dia já vem certo quase sempre |
| Nenhuma categoria vem marcada; sem escolher, aparece "Escolha a categoria." | Uma categoria pré-marcada seria gravada sem a pessoa perceber e distorceria o evento `despesa_registrada` por categoria |
| Categorias em chips com ícone (`ChipSelector` + `EXPENSE_CATEGORY_OPTIONS`), na ordem de `docs/03` | SeletorCategoria de `docs/05` |
| Descrição num `TextInput` do Paper, com contador "n/100" e erro acima de 100. Sem `maxLength` | O `maxLength` conta unidades UTF-16 (um emoji vale 2) e corta texto colado sem avisar. A conta usa `characterCount`, a mesma do repositório e do `length()` do SQLite, sobre o texto aparado |
| Descrição aparada; só espaços vira `null` | Mesma regra do repositório (`normalizeDescription`); a tela faz igual para o contador e a validação baterem com o que é gravado |
| Dia com o `DayPicker` (Hoje marcado), sem data futura | Já previsto na tarefa 22, que levou o seletor para `shared/` |
| Ao salvar, volta direto para a tela anterior, sem tela de confirmação | O fluxo 5 não tem mensagem (diferente do abastecimento, que mostra o preço novo). Menos um toque no registro rápido (pilar 1) |
| Evento `despesa_registrada` só com `category` | `docs/07`: a categoria é um enum fixo, sem valor financeiro nem texto livre. A descrição nunca vai para o analytics |

## Fora do escopo

- Editar e excluir despesas (tarefa 24).
- Atualizar a tela Hoje ao voltar (tarefa 26).

## Como foi verificado

- `expenseRules.test.ts`: obrigatórios, valor zero, limite de 100 contando
  emoji como 1 e ignorando espaços das pontas, dia futuro, montagem com
  descrição aparada e vazia.
- O repositório já tinha testes de gravação e do limite de descrição
  (`refuelAndExpenseRepository.test.ts`).
- `yarn typecheck`, `yarn lint` (só o aviso que já existia no `ChipSelector`)
  e `yarn test` passaram (278 testes).
- **Não testado no aparelho ainda:** não havia emulador conectado.
