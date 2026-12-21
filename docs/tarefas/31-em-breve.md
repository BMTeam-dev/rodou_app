# Tarefa 31: Card "Em breve"

**Concluída em 21/12/2026.** Código:
- `src/features/comingSoon/`: `ComingSoonSection`, `useComingSoon` e `proFeatures`.
- `src/shared/components/ComingSoonCard.tsx`, que é o CardEmBreve.
- A flag `proFeaturesWanted` no slice `persisted` do Redux.
- O tipo `ProFeature` no `analytics.service.ts`.

## Contexto

F7 e H4 (docs/02): medir o interesse nos recursos Pro com um botão "Quero!"
por recurso, sem compra. A meta de docs/09 é 10% dos usuários ativos
clicarem (bom resultado: 25% ou mais), e é ela que decide se o Pro será feito.

## Decisões

| Decisão | Motivo |
|---|---|
| A seção "Em breve" fica só em Ajustes, depois das configurações | Decidido em 21/12/2026. É simples e não mistura com as telas de uso diário. Se a métrica vier fraca por pouca visita, um card no Histórico é uma mudança pequena |
| Depois do "Quero!", o botão vira "Pedido ✓" e fica desativado. O pedido fica guardado no Redux persistido (`proFeaturesWanted`), e o evento sai uma vez por recurso em cada aparelho | Decidido em 21/12/2026. A pessoa vê que o pedido foi registrado, e cliques repetidos não inflam a métrica |
| Quatro recursos, os de F7, com uma frase cada: relatórios, comparação entre plataformas, exportar PDF e backup na nuvem | São os de docs/03. O tipo `ProFeature` não tinha `backup_nuvem`; o valor foi acrescentado |
| Sem preço, "assine" ou qualquer texto de cobrança. Um teste confere | docs/09: "sem tentar cobrar". O preço é o P2, ainda pendente |
| O agradecimento é um `Snackbar` ("Valeu! Isso nos ajuda a decidir o que vem primeiro.") | É curto e não bloqueia a tela. Não promete avisar a pessoa depois, porque o app não tem como contatá-la (sem login) |
| A flag do pedido fica no Redux, não no SQLite | É uma preferência de app, não um dado do produto (`CLAUDE.md`). O backup (tarefa 33) também não precisa levar isso |
| Em Ajustes, "Como calculamos" virou um card igual às seções (título, "Como o app chega no seu lucro" e seta), logo depois delas | Pedido em 21/12/2026: o link solto, entre as seções e a versão, destoava do resto da tela |
| `jest.config.js` passa a transformar o `immer` | O Redux Toolkit usa o `immer`, publicado só como ESM, e por isso nenhum teste de slice rodava. O reducer novo ganhou teste |

## Fora do escopo

- O card no Histórico (ver a primeira decisão).
- "Sugerir melhoria" (tarefa 32, depende do P5).

## Como foi verificado

- `proFeatures.test.ts`: os quatro recursos na ordem de docs/03, nenhum texto de cobrança e o evento só no primeiro toque.
- `redux/__tests__/persistedSlice.test.ts`: cada recurso é guardado uma vez só.
- No emulador (Pixel 9 Pro, Android 17), a seção aparece em Ajustes com os quatro cards e o botão "Quero!".
  - O toque em "Quero!" **não** foi feito no emulador: o app de debug manda o evento para o Firebase de verdade, e um clique de teste entraria na métrica de H4.
  - O comportamento depois do toque está coberto pelos testes da regra e do reducer.
- `yarn typecheck`, `yarn lint` (só o aviso que já existia no `ChipSelector`) e
  `yarn test` passaram (351 testes).
