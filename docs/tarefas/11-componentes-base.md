# Tarefa 11: Componentes base

**Concluída em 20/12/2026.** Código em `src/shared/components/` e
`src/shared/numberInput.ts`.

## Contexto

Os componentes de `docs/05` que as telas dos próximos blocos usam:
CampoDinheiro, CampoNumero, Indicador, CardLucro, SeletorCategoria e
DialogoConfirmacao.

## Decisões

| Decisão | Motivo |
|---|---|
| Nomes em inglês, com o nome de `docs/05` no comentário: `MoneyField` (CampoDinheiro), `NumberField` (CampoNumero), `Indicator`, `ProfitCard` (CardLucro), `ChipSelector` (SeletorCategoria), `ConfirmDialog` (DialogoConfirmacao) | CLAUDE.md: código em inglês. O `EmptyState` (EstadoVazio) já seguia isso |
| `MoneyField` com máscara "de calculadora": os dígitos entram pela direita (1, 2, 3, 4 = R$ 12,34) e o valor devolvido é sempre centavos | O valor é válido a cada tecla e não existe vírgula para errar. Teclado só numérico. Limite de 9 dígitos (R$ 9.999.999,99) |
| Cursor do `MoneyField` sempre no fim | Os dígitos entram pela direita; com o cursor no meio, o número iria para o lugar errado |
| `NumberField` trabalha com inteiros escalados (`decimals` 0, 1 ou 2) e aceita vírgula **ou** ponto | Igual ao banco (tarefa 8): 10,5 km/l = `105`. O teclado decimal do Android mostra vírgula ou ponto conforme o idioma (no emulador em inglês veio ponto). Não aceita separador de milhar no km |
| O `NumberField` guarda o texto digitado | Nem todo passo da digitação é um valor: "10," aparece no caminho de "10,5" |
| Conversões em funções puras (`centsFromDigits`, `parseScaled`, `formatScaled`) com teste; os componentes só exibem | CLAUDE.md: lógica fora do componente. Nenhuma conversão passa por ponto flutuante |
| `ProfitCard`: zero aparece neutro (branco), não verde | `docs/05` diz verde se positivo e vermelho se negativo; zero não é nenhum dos dois. Regra em `moneyTone` (`shared/money.ts`) |
| O prejuízo mostra o sinal "-" além da cor | Quem não distingue verde de vermelho também entende |
| `Indicator` recebe o valor já formatado; `null` mostra "—" | RG4 (divisão por zero), num lugar só. A formatação de cada indicador é de quem calcula |
| `ChipSelector` genérico; as opções de despesa (rótulo e ícone) ficam em `features/expenses/expenseCategories.ts` | `shared/` não pode importar de `services/`, onde estão as categorias (CLAUDE.md) |
| Chip selecionado com fundo na cor da marca e ícone escuro | Com ícone próprio, o Paper não mostra o "✓", e o realce padrão quase não se via no aparelho. O ícone recebe a cor explicitamente, porque o Paper o pinta com a cor da marca e ele sumia no fundo |
| `ConfirmDialog` com o verbo da ação no botão ("Excluir", não "OK") e `destructive` em vermelho | Deixa claro o que vai acontecer (RG5) |
| `paperTheme` passa a definir `secondaryContainer`, `surfaceVariant` e `elevation` com a paleta do app | Sem isso, chips e diálogos herdavam o lilás do `MD3DarkTheme` |
| Campos com fonte de 22 px | `docs/05`: campos grandes, uso rápido com o carro parado |

## Fora do escopo

- `BarraMeta`, `ItemDia` e `CardEmBreve` (`docs/05`): entram com as telas do Histórico e do F7.
- Tema claro: o tema escuro ainda é [Sugestão] e é decidido na tarefa 12. Os componentes usam só as cores de `configs/`, então trocar a paleta não exige mexer neles.

## Como foi verificado

- `src/shared/__tests__/numberInput.test.ts` e `moneyTone` em `money.test.ts` (37 testes novos): máscara de calculadora, apagar, limite de dígitos, vírgula e ponto, casas demais, ida e volta de `formatScaled`.
- No emulador, com uma vitrine temporária na tela Hoje (não entrou no commit):
  - CardLucro verde e vermelho, Indicador com "—";
  - `1234`, apagar e `9` no campo de dinheiro deram R$ 12,39 (`1239`);
  - `12.5` no consumo deu `125`;
  - erro no campo de km apareceu;
  - chip selecionado devolveu `pedagio`;
  - diálogo com "Excluir" em vermelho.
  - Ali apareceram os três problemas corrigidos acima: chip selecionado pouco visível, ícone sumindo e o lilás do tema.
- `yarn typecheck`, `yarn lint` e `yarn test` (155 testes) passaram.
