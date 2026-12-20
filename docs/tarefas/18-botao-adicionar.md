# Tarefa 18: Botão "+" de registros

**Concluída em 20/12/2026.** Código em `src/features/records/AddRecordButton.tsx`.

## Contexto

O botão flutuante "+" de Hoje e Histórico (`docs/05`, navegação), com as
opções Turno já encerrado, Abastecimento e Despesa. As três telas são das
tarefas 21, 22 e 23.

## Decisões

| Decisão | Motivo |
|---|---|
| `FAB.Group` do React Native Paper (botão que abre um menu de opções com rótulo) | Já é a biblioteca de interface do app; rótulos visíveis ao lado de cada opção, sem precisar adivinhar ícone |
| Rotas `QuickShift` (T6), `Refuel` (T7) e `Expense` (T8) registradas agora, com uma tela "Em construção" cada | O botão funciona de ponta a ponta desde já, e cada tarefa seguinte só troca o conteúdo da sua tela. As rotas ficam num `Stack.Group` com cabeçalho, por cima das abas |
| Pastas: `features/shift/` (turnos, T4 a T6), `features/refuel/`, `features/expenses/` e `features/records/` (o botão) | `shift` é a pasta do exemplo do `CLAUDE.md`. O botão fica em `records/` porque é usado por duas abas e não pertence a nenhuma delas |
| Iniciar e encerrar turno não entram no menu | `docs/05` lista só as três opções; o turno ao vivo tem o botão principal da tela Hoje (T3, tarefa 26) |
| Botão na cor da marca com "+" escuro; opções com fundo `base.primary` e ícone na cor da marca; fundo da tela escurecido (`transparency.backdrop`, novo em `colors.ts`) | Paleta do app, sem o lilás padrão do Paper. O fundo escuro deixa os rótulos legíveis por cima do conteúdo |
| Rótulos em 16 px e opções de 56 px | Botões grandes (`docs/05`) |
| Com o menu aberto, o "voltar" do Android fecha o menu | Hoje e Histórico são a raiz da pilha: sem isso, o "voltar" fecharia o app com o menu aberto |
| O menu fecha ao sair da tela (trocar de aba ou abrir um registro) | Ao voltar do registro, a tela aparece limpa, e não com o menu ainda aberto |
| O botão fica dentro de cada tela, e não num `Portal` | Num `Portal` ele apareceria também por cima de Ajustes |
| Leitor de tela: "Adicionar registro" / "Fechar menu de registros" | O "+" sozinho não diz nada a quem não vê o ícone |

## Fora do escopo

- O conteúdo das três telas (tarefas 21, 22 e 23).
- Evento de analytics ao abrir o menu: `docs/07` não define; os eventos são
  os de cada registro salvo.

## Como foi verificado

- No emulador (Pixel 9 Pro, Android 17): o "+" aparece em Hoje e em
  Histórico (e não em Ajustes); abre o menu com as três opções; o "voltar"
  com o menu aberto fecha o menu e mantém a tela; cada opção abre a tela
  certa com o título no cabeçalho; ao voltar, a aba aparece com o menu
  fechado. Testado: Abastecimento e Turno já encerrado a partir de Hoje, e
  Despesa a partir de Histórico.
- `yarn typecheck`, `yarn lint` e `yarn test` passaram.
- Sem teste unitário: não há regra nova, só navegação.
