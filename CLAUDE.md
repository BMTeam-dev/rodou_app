# Rodou

App Android para motoristas e entregadores de aplicativo verem o **lucro
real** do dia. React Native (0.87.x, New Architecture), TypeScript, Redux
Toolkit, React Navigation v7, styled-components/native, React Native Paper,
Firebase Analytics + Crashlytics. A estrutura segue o padrão do projeto
player-2 (BMTeam-dev/player-2).

## Produto: leia `docs/` antes de implementar

`docs/` é a **fonte de verdade** do produto (ver `README.md`). Antes de
implementar uma funcionalidade, leia o trecho correspondente e respeite o
status de cada item: **[Confirmado]** pode implementar; **[Sugestão]** e
**[Pendente]** não, sem confirmação (`docs/10-decisoes.md`). Ao tomar uma
decisão nova, registre-a em `docs/10-decisoes.md`. O `escopo-mvp.md` da raiz
é só histórico.

**Toda tarefa do `TASKS.md` ganha um arquivo em `docs/tarefas/`**
(`NN-nome-curto.md`, no mesmo PR) com as decisões técnicas tomadas e o
motivo de cada uma. Formato e índice em `docs/tarefas/README.md`.

Restrições do MVP que moldam o código:

- **Sem login, sem backend, 100% offline.** Os dados ficam no aparelho. Não
  adicione Firebase Auth, Firestore nem Cloud Functions sem uma decisão
  registrada.
- **Dinheiro em centavos inteiros** (RG1), nunca `number` com casas decimais.
  Use `shared/money.ts` para formatar e converter.
- **Cálculos de lucro são funções puras com teste unitário obrigatório**
  (docs/07). Nada de cálculo dentro de componente.
- **Analytics sem valores financeiros nem dados pessoais** nos parâmetros.
  Evento novo ou alterado: atualize `docs/11-eventos-analytics.md` e o teste
  do service. Mensagem de `Error` também não leva valor, km, data nem nome de
  arquivo: ela pode ir para o Crashlytics.

## Estrutura de pastas (`src/`)

- `App.tsx` - bootstrap: Redux `Provider` + `PersistGate`,
  `NavigationContainer` (com `screen_view` do Analytics a cada troca de
  rota), `PaperProvider`. Não deveria crescer muito além disso.
- `navigation/` - tudo relacionado a rotas:
  - `screensTypes.ts` - uma entrada por tela, com os parâmetros que ela
    recebe (ou `undefined`): `ScreensTypes` pro stack raiz, `TabsTypes`
    pras 3 abas (Hoje, Histórico, Ajustes).
  - `navigationTypes.ts` / `props.tsx` - tipos derivados de `screensTypes.ts`
    pra cada tela importar suas próprias `Props` já tipadas.
  - `index.tsx` - o `Stack.Navigator` raiz. Telas condicionais: sem
    onboarding concluído mostra Boas-vindas/Onboarding; depois, as abas e
    as telas empilhadas por cima delas.
  - `MainTabs.tsx` - as abas.
- `redux/` - um arquivo de slice por domínio, mais `types.ts` (shape de cada
  slice), `store.ts` (monta o store e decide **o que persiste**) e
  `storage.ts` (adapter MMKV do `redux-persist`). O redux guarda só flags e
  preferências de app: **os dados do produto vão para o banco local**.
- `services/` - lógica que fala com o mundo de fora (Firebase, banco local,
  APIs nativas), sem depender de nenhuma tela. Hoje: `analytics/`,
  `crashReporting/`, `database/` e `backup/` (arquivo do backup: gravar,
  compartilhar, escolher e ler; o formato e a validação ficam em
  `database/backupFormat.ts`, e o SQL em `database/backupRepository.ts`). O backup recusa números acima de `MAX_BACKUP_NUMBER` e turnos cujos campos
  não batem entre si: campo novo no turno pede revisão de `isCoherentShift`.
  Services nunca importam de `features/`; a dependência é
  sempre features → services.
- `features/<nome>/` - uma tela (ou grupo pequeno de telas relacionadas) +
  tudo que só ela usa. `features/records/AddRecordButton` é o "+" de Hoje e
  Histórico; as telas que ele abre (`QuickShift`, `Refuel`, `Expense`) já
  estão registradas na navegação. As mesmas telas editam um registro quando
  recebem o id (`{ shiftId }`, `{ refuelId }`, `{ expenseId }`); o turno ao
  vivo se edita em `EditShift`. Para abrir a edição de um turno, use
  `shiftEditRoute` (`records/editRoutes.ts`). Exclusão: `DeleteRecordButton`
  + `useRecordRemoval` (RG5). `features/dayDetail/` (`DayDetail: { date }`)
  lista os registros de um dia e é a porta de entrada dessas edições.
- `shared/` - utilitário genérico usado por mais de um service/feature, sem
  depender de nenhum dos dois (ex: `money.ts`, `formatNumber.ts` para km). `shared/components/` tem os
  componentes visuais reaproveitados: `EmptyState`, `KeyboardAvoider` e os
  de docs/05 com nome em inglês (`MoneyField` = CampoDinheiro, `NumberField`
  = CampoNumero, `Indicator`, `ProfitCard` = CardLucro, `ChipSelector` =
  SeletorCategoria, `ConfirmDialog`) `TimeField` (hora "HH:MM" pelo
  teclado, com `shared/clockTime.ts`), `DateField` (data "DD/MM/AAAA", com
  `shared/dateInput.ts`) e `DayPicker` (dia de um registro: Hoje, Ontem...
  e "Outro dia", com `shared/dayChoice.ts`). Sem seletor nativo de data/hora. Campo de dinheiro ou número em tela
  usa esses, nunca um `TextInput` com conversão própria. `NumberField` em
  campo opcional precisa de `onInvalid` (valor `NumberInput`), senão um texto
  inválido é salvo como vazio. `GoalBar` =
  BarraMeta e `DayItem` = ItemDia recebem os números prontos de
  `domain/calculations` (`shared/` não importa de `domain/`).
  `ComingSoonCard` = CardEmBreve. Botão sempre por `Buttons.tsx`, nunca o
  `Button` do Paper direto: `PrimaryButton` (56dp, a única ação principal da
  tela) e `SecondaryButton` (texto ou contorno, mínimo de 48dp; `large` para
  56dp). Qualquer outra coisa tocável também tem no mínimo `MIN_TOUCH_SIZE`
  (48dp, C17).
- `configs/` - paleta (`colors.ts`) e tema do Paper (`paperTheme.ts`), num
  lugar só.
- `domain/calculations/` - as fórmulas de docs/03 como funções puras
  (decisões em `docs/tarefas/13-calculos.md`). Ficam fora de `features/`
  porque Hoje e Histórico usam as mesmas; dependem só de `shared/`.
  - `refuelUnitPriceCents` (F3): preço novo do combustível a cada
    abastecimento, gravado com `refuels.createUpdatingFuelPrice` (que só troca
    o preço se não houver um mais recente, C24).
  - `shiftFuelCostCents` (F2.3): chamada ao encerrar/salvar e ao editar o km
    de um turno, sempre com o snapshot de preço e consumo do próprio turno.
  - `summarizeDay` (F5) e `summarizePeriod` (F6) recebem direto os `Shift` e
    `Expense` dos repositórios e a `AppConfig`. `goalProgress` para a meta.
  - Divisão por zero vem como `null`: mostre com `Indicator` (`—`, RG4).
  - Toda divisão de dinheiro passa por `divideRounded` (inteiros, meio para
    cima). Fórmula nova ou alterada = teste novo; os casos de docs/09 ficam
    em `__tests__/requiredCases.test.ts`.

## Banco local (`services/database/`)

SQLite com `@op-engineering/op-sqlite` (docs/10, C6); decisões em
`docs/tarefas/08-banco-local.md` e `09-repositorios.md`. As telas nunca acessam o banco direto.

- As features usam `getRepositories()` (`database.service.ts`): `config`,
  `shifts`, `refuels`, `expenses`, com os tipos de `models.ts`. Erro de regra
  vem como `RecordError` (`errors.ts`): decida pelo `code` e mostre a
  `message`, que já está em português. SQL só dentro dos repositórios.
- O repositório não calcula lucro nem custo: o custo de combustível (F2.3) e
  o preço por abastecimento (F3) vêm de `domain/calculations` e chegam
  prontos.
- **Mudança de esquema = migração nova** em `migrations/` (próximo número,
  adicionada ao fim de `migrations/index.ts`). Nunca edite uma migração já
  publicada.
- Tabelas `STRICT`, nomes em português iguais aos de docs/06. Decimais não
  monetários como inteiros escalados (`consumo_medio_decimos` = km/l × 10).
- Datas: use `shared/localDateTime.ts` para gravar (nunca `toISOString()`,
  UTC quebra RG3) e `shared/calendar.ts` para dia, semana (segunda a
  domingo) e mês (`today`, `weekOf`, `monthOf`, `offsetWeek`...). Nunca faça
  conta de data somando milissegundos na hora local.
- Testes de banco usam `testing/nodeSqliteConnection.ts` (SQLite do Node,
  em memória) com `initializeDatabase`, as mesmas migrações do app.
- Toda chamada passa pela fila de `serializeConnection.ts`. Dentro de
  `transaction`, use só o `tx` recebido: chamar `db` lá dentro trava o banco.
- Horário já gravado é editado em texto, com o fuso original (`clockOf`,
  `shiftEditRules.ts`): converter para o fuso do aparelho muda o dia (RG3).

## Como adicionar um módulo/feature novo

Exemplo: a tela "Iniciar turno" (T4).

1. Registre a tela em `navigation/screensTypes.ts`:
   ```ts
   export type ScreensTypes = {
     // ...
     StartShift: undefined; // T4
   };
   ```
2. Adicione a linha em `navigation/props.tsx`:
   ```ts
   export type StartShiftProps = StackScreenProps<'StartShift'>;
   ```
   (se for uma aba, registre em `TabsTypes` e use `TabScreenProps`)
3. Crie `src/features/shift/`:
   - `styles.ts` - todo o styled-components do módulo, exportado por nome
     (`Screen`, `Title` etc.).
   - `StartShiftScreen.tsx` - o componente, recebendo `StartShiftProps`. Se
     a lógica crescer (vários `useState`, efeitos, chamadas assíncronas),
     extraia para um hook `useStartShift.ts` que a Screen só chama.
   - Regras puras do módulo (validação de formulário etc.) em
     `shiftRules.ts`, com teste em `__tests__/shiftRules.test.ts`.
4. Registre a tela em `navigation/index.tsx`, dentro de um
   `<Stack.Group screenOptions={withHeader}>` ao lado de `MainTabs`.
5. Se a ação é um evento de docs/07, chame a função correspondente de
   `analyticsService`.

Nomes de código em inglês (`StartShift`, `Refuel`, `Expense`); textos da
interface e comentários em português. A correspondência com os nomes de
docs/05 fica no comentário da tela em `screensTypes.ts` (T1-T12).

## Redux: o que persiste e por quê

`redux/store.ts` decide isso explicitamente, em duas camadas:

1. `whitelist: ['persisted']` - só o slice `persisted` sobrevive a fechar o
   app.
2. `createWhitelistFilter('persisted', ['onboardingCompleted', 'proFeaturesWanted', 'analyticsEnabled'])`
   - mesmo dentro do slice `persisted`, só os campos listados são salvos.
   Adicionar um campo em `PersistedSlice` (`redux/types.ts`) SEM incluir o
   nome dele nessa lista não tem efeito nenhum: ele nunca sai da memória.
   Campo novo não precisa de migração: o `autoMergeLevel2` mantém o valor
   inicial quando o estado guardado não tem o campo.

Testes de slice rodam no Jest (`redux/__tests__/`) porque o `jest.config.js`
transforma o `immer`, que só é publicado como ESM.

## Convenção de comentários

Comentário só quando explica um **porquê** não óbvio: uma decisão de
produto (cite o item de `docs/`), um workaround para um bug real de uma
biblioteca, uma armadilha de API. Nunca o "o quê".

## Comandos

- `node .yarn/releases/yarn-3.6.4.cjs` (ou `corepack enable` + `yarn`) -
  instala as dependências. Nunca `npm install`: ele gera um
  `package-lock.json` e reescreve o `yarn.lock` em formato v1.
- `yarn android` - roda no emulador/aparelho (com `yarn start` aberto).
- `yarn test` / `yarn lint` / `yarn typecheck`.
- `yarn splash:generate` - regenera a splash a partir de `assets/logo.svg`.
  Reescreve `styles.xml`, `colors.xml` e `AndroidManifest.xml` apagando os
  comentários: restaure os três depois (`git checkout` dos arquivos) e
  mantenha só os PNGs gerados.

## Limitações conhecidas

- **`google-services.json` obrigatório**: o build Android falha sem
  `android/app/google-services.json` (Firebase Console > Configurações do
  projeto > app Android `com.bmteam.rodou`). Fica fora do git por padrão
  (`.gitignore`).
- **Só Android no MVP** (docs/02). A pasta `ios/` veio do template e não tem
  Firebase configurado; não é mantida.
- **Formulário com teclado no Android**: envolva o conteúdo com
  `shared/components/KeyboardAvoider`, não com `KeyboardAvoidingView` direto
  (edge-to-edge desliga o `adjustResize`; ver comentário no componente).
- **Safe area**: o `SafeAreaView` em `App.tsx` já afasta todas as telas das
  barras do sistema. Não envolva telas com outro `SafeAreaView` nem use
  `useSafeAreaInsets` por conta própria: abaixo dele as insets são 0.
- **Versão do app**: o `version` do `package.json` é a fonte única. O
  `build.gradle` lê o mesmo campo para o `versionName`, e Ajustes mostra
  `shared/appVersion.ts`. O `versionCode` continua no `build.gradle` e sobe
  a cada envio à Play Store.
- **Dependências com versão exata** (`@react-native-firebase/*` 26.4.0,
  `@react-navigation/bottom-tabs` 7.20.0): cada módulo do RN Firebase exige
  a MESMA versão do `app`, e o bottom-tabs mais novo exige um
  `@react-navigation/native` mais novo. Atualize em bloco, nunca um só.
  `@dr.pogodin/react-native-fs` fica na 2.40.4: a 2.41 usa `ArrayBuffer` na
  especificação do módulo, e o codegen do RN 0.87 recusa (a build do Android
  falha em `generateCodegenArtifactsFromSchema`).
- **Release exige `android/keystore.properties`**; para testar sem ele,
  `./gradlew assembleRelease -PallowDebugSigning`. O release usa R8: teste-o
  no aparelho ao adicionar biblioteca nativa.
- **Crashlytics não funciona em build de debug**: é um gate nativo
  (`BuildConfig.DEBUG`). Ver comentário em
  `services/crashReporting/crashReporting.service.ts`.
- **Identificador `com.bmteam.rodou` e nome "Rodou" são provisórios**
  (docs/10, P3). O `applicationId` não pode mudar depois do primeiro envio à
  Play Store: troque antes, se o nome mudar.
