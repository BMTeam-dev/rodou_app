# Tarefa 15: Boas-vindas

**Concluída em 20/12/2026.** Código em `src/features/welcome/`.

## Contexto

A tela T1 (`docs/05`), primeira coisa que a pessoa vê no primeiro uso
(fluxo 1 de `docs/04`). A estrutura (rota, botões e troca automática para as
abas quando o onboarding termina) já vinha do esqueleto do projeto; esta
tarefa ajustou o conteúdo ao `docs/`.

## Decisões

| Decisão | Motivo |
|---|---|
| Título "Descubra quanto você realmente lucra" | É a promessa escrita no fluxo 1 de `docs/04`. O texto anterior ("Quanto você realmente lucrou hoje?") era do esqueleto |
| Subtítulo "O que sobra depois do combustível, das despesas e dos custos fixos." | Diz numa frase o que é "lucro real" (C2), com os três custos que o app desconta. Não promete "sem cadastro" nem "dados no celular": isso é a S3, ainda [Sugestão] |
| Logo = o PNG da splash (`assets/bootsplash/logo.png`), 120 px | Mesma imagem e tamanho da splash, então a transição não troca de imagem. Sem `react-native-svg`, que seria uma dependência nova só para isso. O logo é provisório (tarefa 34): ao rodar `yarn splash:generate`, a tela acompanha |
| Botões de 56 px de altura e texto de 17 px, ocupando a largura toda | `docs/05`: botões grandes, uso rápido |
| "Começar" preenchido e "Restaurar backup" contornado | Uma ação principal por tela (`docs/05`); restaurar é o caminho secundário (fluxo 7) |
| "Restaurar backup" aparece desativado | `TASKS.md`: é ativado na tarefa 33, que está no MVP. Mostrar desativado mantém o layout final e evita esquecer o botão |
| O título é marcado como cabeçalho para acessibilidade | O leitor de tela anuncia a promessa como título da tela |

## Fora do escopo

- O fluxo de restaurar backup (tarefa 33).
- Eventos de analytics: `docs/07` não define evento para esta tela; o
  `screen_view` já é registrado pela navegação.

## Como foi verificado

- No emulador (Pixel 9 Pro, Android 17), depois de limpar os dados do app
  para voltar ao primeiro uso: a tela aparece com logo, título, subtítulo e
  os dois botões; "Restaurar backup" fica desativado; "Começar" abre o
  Onboarding e o "voltar" retorna às Boas-vindas.
- `yarn typecheck`, `yarn lint` e `yarn test` (198 testes) passaram.
