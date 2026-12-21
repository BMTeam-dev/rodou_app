# Tarefa 27: Como calculamos

**Concluída em 21/12/2026.** Código em `src/features/howWeCalculate/`
(`HowWeCalculateScreen`, `howWeCalculateContent`), com os links em
`features/today/TodayScreen.tsx` e `features/settings/SettingsScreen.tsx`.

## Contexto

T12 explica as contas de F5 em linguagem simples (pilar 5 de `docs/01`:
confiança nos números). A tela é aberta pelo card de lucro de Hoje (F5) e
por Ajustes (F8).

## Decisões

| Decisão | Motivo |
|---|---|
| Nove seções, uma por regra: lucro, faturamento, combustível (F2.3), abastecimento fora do lucro (C10, C12), custo fixo (C7, C13), despesas, ganho por hora e custo por km (RG4), de que dia é o turno (RG3), semana e mês (F6) | Cobre tudo o que aparece em Hoje e no Histórico. Cada seção cita, num comentário do código, a regra de `docs/` em que se baseia, para o texto não se afastar dela |
| Os exemplos usam o caso "Dia básico" de `docs/09` (R$ 300, 200 km, R$ 6,00/l, 10 km/l), e um teste confere que o lucro (R$ 180,00) e o ganho por hora (R$ 22,50) do texto são os que o `summarizeDay` calcula | Se uma fórmula mudar, o teste avisa que o texto ficou errado |
| A linha "Com os seus números" aparece no combustível e no custo fixo, com os valores atuais da configuração | Decidido em 21/12/2026. A pessoa refaz a conta com os valores dela. São as duas contas que dependem da configuração; as outras dependem só dos registros |
| O combustível por km usa `shiftFuelCostCents(1, preço, consumo)`, e o texto diz "cerca de" | É a mesma conta e o mesmo arredondamento do turno. O "cerca de" existe porque o turno arredonda o total, não o valor por km |
| O custo fixo usa `dailyFixedCostCents`, explica quando a pessoa não informou os dias ("contamos 26") e tem um texto próprio para custo fixo zero | São as mesmas funções do cálculo, então o texto não pode divergir do valor descontado |
| Consumo mostrado sem ",0" quando é inteiro ("10 km/l"), e em km/m³ para GNV | Leitura mais natural. O GNV usa m³ (F1) |
| Se a configuração não carregar, a tela mostra só o texto fixo | As linhas pessoais são um extra. Uma tela de erro esconderia a explicação |
| Link em Hoje: botão de texto "Como calculamos" dentro do `ProfitCard` | F5. Fica junto do número que ele explica |
| Link em Ajustes: um botão no espaço reservado atual, mantido quando a tela for montada (tarefa 30) | Decidido em 21/12/2026. Assim a tarefa fica completa (F8) sem esperar a 30 |
| Sem evento de analytics | `docs/07` não prevê nenhum |

## Fora do escopo

- A explicação da meta do mês (`goalProgress`), que entra com a `BarraMeta`
  no Histórico (tarefa 28) se for preciso.
- O resto de Ajustes (tarefa 30).

## Como foi verificado

- `howWeCalculateContent.test.ts`:
  - consumo formatado ("10 km/l", "10,5 km/l", "13,2 km/m³");
  - combustível por km, em litro e em GNV;
  - custo fixo com os dias informados, com 26 dias quando não informados e com valor zero;
  - "Com os seus números" só quando há configuração;
  - os exemplos do texto batem com o `summarizeDay`.
- No emulador (Pixel 9 Pro, Android 17):
  - "Como calculamos" no card de Hoje abre a tela.
  - Com a configuração do aparelho, as linhas pessoais mostram R$ 50,00 ÷ 15 km/l = R$ 3,33 por km e R$ 1.200,00 ÷ 27 dias = R$ 44,44.
  - O botão em Ajustes abre a mesma tela.
- `yarn typecheck`, `yarn lint` (só o aviso que já existia no `ChipSelector`) e
  `yarn test` passaram (318 testes).
