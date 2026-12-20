# Tarefa 22: Abastecimento

**Concluída em 20/12/2026.** Código em `src/features/refuel/` (`RefuelScreen`,
`useRefuel`, `refuelRules`), com `domain/calculations/fuelPrice.ts`,
`refuels.createUpdatingFuelPrice` e `shared/components/DayPicker.tsx`.

## Contexto

A tela T7 / F3, aberta pelo "+" (tarefa 18), segue o fluxo 4 de `docs/04`.
Ao salvar, o preço do combustível na configuração passa a ser valor ÷
quantidade. O valor pago **não entra no lucro** (C10, que aprovou a S6).

## Decisões

| Decisão | Motivo |
|---|---|
| Ordem dos campos: valor pago (focado ao abrir), quantidade, km do painel (opcional), dia | Mesma ordem de `docs/05` e do fluxo 4. O valor é o que a pessoa tem à mão no posto (o comprovante) |
| A quantidade aceita até 2 casas, na unidade do combustível: "Quantos litros…" ou "Quantos m³…" (GNV), com o sufixo `l` ou `m³` | `docs/06` (decimal de 2 casas, litros ou m³). Usa o `fuelUnit` do onboarding |
| Preço = `refuelUnitPriceCents(valor, centésimos) = divideRounded(valor × 100, centésimos)`, com meio para cima | F3. É uma função pura em `domain/calculations` com teste, e tem o mesmo arredondamento das outras divisões de dinheiro (tarefa 13) |
| Um preço que arredondaria para zero é recusado ("Confira o valor e a quantidade.") | A configuração não aceita preço zero (`CHECK > 0`). Isso só acontece com um erro de digitação, por exemplo R$ 1,00 por 300 l |
| Abastecimento e preço novo são gravados **numa transação só**, com `refuels.createUpdatingFuelPrice(input, preço)` | Se uma das gravações falhar, nenhuma fica pela metade. O preço chega pronto: o repositório continua sem calcular nada (revê uma decisão da tarefa 9) |
| O preço é atualizado **sempre**, inclusive para um abastecimento de dias atrás | F3 diz "ao salvar" sem exceção. **Ponto a revisar:** registrar um abastecimento antigo depois de um mais novo troca o preço pelo antigo |
| O preço novo vale só para os turnos encerrados depois. Os turnos já salvos ficam com o snapshot | F2.3 e caso "Snapshot" de `docs/09` |
| Depois de salvar, a tela mostra "Abastecimento salvo" e a mensagem "Preço do combustível atualizado para R$ 6,29.", com um botão OK | Fluxo 4 (mensagem). Com um aviso rápido na tela anterior, a pessoa não teria tempo de ler o preço novo, e a tela Hoje ainda é provisória |
| Dia escolhido com o `DayPicker` em `shared/` (Hoje marcado, Ontem, os 5 dias antes e "Outro dia" com a data digitada) | Saiu da tela de turno já encerrado (tarefa 21) para servir também ao abastecimento e à despesa (tarefa 23). As regras ficam em `shared/dayChoice.ts`, inclusive "o dia não pode ser depois de hoje" |
| O km do painel é só guardado. Não é validado contra o km dos turnos e não é usado em nenhum cálculo | `docs/06` diz que é opcional e nenhum cálculo do MVP usa esse valor |
| Evento `abastecimento_registrado` sem parâmetros | `docs/07`. Sem valores |

## Fora do escopo

- Editar e excluir abastecimentos (tarefa 24). Editar não deve mexer no preço
  da configuração: isso ainda vai ser decidido lá.
- Listar os abastecimentos no Histórico.

## Como foi verificado

- Testes:
  - `fuelPrice.test.ts`: divisão, arredondamento e recusa de zero.
  - `refuelRules.test.ts`: campos obrigatórios, unidade da mensagem, preço zero, dia futuro, montagem e mensagem.
  - `refuelAndExpenseRepository.test.ts`: grava os dois; sem configuração não grava nada; se o banco recusa o preço, o abastecimento também é desfeito.
  - `dayChoice.test.ts`: testes movidos de `shiftRules`.
- No emulador (Pixel 9 Pro, Android 17):
  - Salvar com o formulário vazio mostra os erros de valor e quantidade.
  - R$ 200,00, 31,80 l e km 45700 gravam o abastecimento, e o preço vai de R$ 6,60 para R$ 6,29. A tela mostra a mensagem com o preço novo.
  - A tela de turno já encerrado continua recusando uma data futura com o `DayPicker` compartilhado.
- `yarn typecheck`, `yarn lint` e `yarn test` passaram (269 testes).
