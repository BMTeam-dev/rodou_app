# Tarefa 35: Revisão de interface

**Concluída em 21/12/2026.** Código em:
- `src/shared/components/Buttons.tsx` (`PrimaryButton`, `SecondaryButton`, `MIN_TOUCH_SIZE`);
- `ChipSelector` e o Histórico (semana/mês e setas);
- os textos listados abaixo.

## Contexto

As diretrizes de interface de docs/05 pedem três coisas:
- botões e campos grandes, porque o app é usado com pressa, às vezes com o carro parado no trânsito;
- no máximo uma ação principal por tela;
- textos curtos, na linguagem do motorista.

O tema escuro é [Sugestão] e ficou fora desta tarefa. O app já é escuro.

## Decisões

| Decisão | Motivo |
|---|---|
| Tudo que recebe toque tem no mínimo **48dp**; o botão principal, **56dp** (C17) | 48dp é o mínimo de toque recomendado no Android. Antes, os chips tinham 32 e os botões de texto e o seletor de semana/mês, 40 |
| Botão só por `PrimaryButton` ou `SecondaryButton` (`shared/components/Buttons.tsx`), não pelo `Button` do Paper | O estilo do botão grande estava copiado em 10 telas. Com o componente, uma tela nova já nasce no tamanho certo, sem precisar lembrar |
| `PrimaryButton` é sempre cheio; `SecondaryButton` é texto ou contorno, com `large` para ficar a 56dp ao lado do principal (Boas-vindas, "Pular" no onboarding) | O tipo deixa clara qual é a ação principal da tela. O `SecondaryButton` não aceita `contained` |
| Os botões de "Tentar de novo" e "Voltar" dos estados de erro viraram `PrimaryButton` | São a única ação dessas telas |
| Chip a 48dp aumentando a margem do **texto**, não a altura do chip | A área que recebe o toque no chip do Paper tem a altura do conteúdo. Com só o chip mais alto, o fundo cresceria, mas o toque perto da borda não pegaria |
| Semana/mês: altura da linha do texto 30 (+18 de margem interna = 48). Setas do período: ícone de 32 (+16 = 48) | São as medidas que o Paper soma em cada componente. As duas foram conferidas no emulador |
| "Quero!" de "Em breve" com contorno, em vez de cheio (C17) | Ajustes tinha quatro botões verdes cheios e nenhuma ação principal. O card continua chamando atenção pelo ícone e pelo título |
| "Como calculamos" fica de fora da regra de textos curtos | É a tela de explicação. Encurtar tiraria justamente o que ela explica |

## Textos alterados

| Onde | Antes | Depois |
|---|---|---|
| Erro ao iniciar com turno aberto (`SHIFT_ALREADY_OPEN`) | Já existe um turno em andamento. Encerre-o antes de iniciar outro. | Já tem um turno em andamento. Encerre esse turno antes de iniciar outro. |
| Erro ao editar o fim de turno aberto (`SHIFT_STILL_OPEN`) | Este turno ainda está em andamento. Encerre-o antes de editar o fim. | Este turno ainda está em andamento. Encerre o turno antes de mudar o fim. |
| Sem plataforma (`NO_PLATFORMS`) | Selecione pelo menos uma plataforma. | Escolha pelo menos uma plataforma. (igual à validação do onboarding) |
| Iniciar turno, km preenchido | Já preenchemos com o km em que você encerrou o último turno. Confira no painel. | É o km em que você encerrou o último turno. Confira no painel. |
| Detalhe do dia, nota dos abastecimentos | O abastecimento atualiza o preço do combustível, mas não sai do lucro: o combustível é descontado pelos km de cada turno. | Abastecimento não sai do lucro: o combustível já é descontado pelos km de cada turno. |

Os outros textos já eram curtos e falavam "você" ("Quanto você gastou?", "Com o quê?", "Quando foi?"), e ficaram como estavam.

## Como foi verificado

- `yarn typecheck`, `yarn lint` (só o aviso que já existia no `ChipSelector`) e `yarn test` passaram (363 testes).
- Medidas no emulador (Pixel 9 Pro, densidade 3):
  - **Hoje:** "Iniciar turno" com 56dp; "Ver registros do dia" e "Como calculamos" com 48dp.
  - **Despesa:** chips de categoria e de dia com 48dp.
  - **Histórico:** semana/mês e as setas com 48dp.
  - **Ajustes:** "Quero!" com contorno e 48dp.
