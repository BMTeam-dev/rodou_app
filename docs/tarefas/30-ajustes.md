# Tarefa 30: Ajustes

**Concluída em 21/12/2026.** Código em `src/features/settings/`:
- `SettingsScreen` com `useSettings`;
- `EditSettingsScreen` com `useEditSettings`;
- `settingsRules`.

Rota nova `EditSettings: { section }`. Os campos do onboarding saíram para
`src/features/onboarding/ConfigFields.tsx`. A versão vem de
`src/shared/appVersion.ts`, e o `android/app/build.gradle` lê o `versionName`
do `package.json`.

## Contexto

F8: editar a configuração do onboarding (veículo, combustível, consumo, preço,
plataformas, custo fixo, dias planejados e meta), com os links "Como
calculamos" e versão do app. Backup (33), "Em breve" (31), feedback (32) e
política de privacidade (38) entram na mesma aba depois.

## Decisões

| Decisão | Motivo |
|---|---|
| Ajustes é uma lista de três seções com os valores atuais. Cada seção abre a própria tela de edição, com um Salvar: Veículo e combustível, Plataformas, Custo fixo e meta | Decidido em 21/12/2026. Cada edição fica curta, e a aba recebe backup, "Em breve" e feedback sem virar um formulário enorme |
| Uma rota só, `EditSettings: { section }`, com o título da seção | As três telas só mudam os campos. Uma rota por seção repetiria o mesmo hook três vezes |
| Os campos e as validações são os do onboarding (`ConfigFields`, `validateStep`, `toConfigInput`) | O que vale para salvar a primeira vez vale para mudar. Duplicar a regra deixaria as duas divergirem |
| Salvar grava a configuração inteira (`config.save`), com os campos das outras seções como estavam | O repositório já grava assim (F1/F8). Mudar só uma coluna exigiria um método novo sem ganho |
| Custo fixo e meta se removem deixando o campo em branco: o custo volta a zero e a meta some, junto com a barra do Histórico | É o mesmo resultado do "Pular" do onboarding, sem um botão a mais |
| Avisos na edição: consumo e preço valem para os turnos encerrados daqui para a frente (F2.3); custo fixo e dias recalculam o histórico (C14); tirar uma plataforma não apaga os ganhos dela nos turnos salvos | São as três mudanças cujo efeito não é óbvio. O turno guarda o próprio snapshot, e `editablePlatforms` (tarefa 24) mantém as plataformas antigas na edição |
| `meta_definida` (docs/07) dispara ao criar ou mudar a meta em Ajustes, não ao manter nem ao tirar | O evento mede quem usa a meta. Salvar outra seção sem mexer na meta não é definir |
| Versão: o `package.json` é a fonte única, começando em **1.0.0**. O `build.gradle` lê o `version` dele para o `versionName`. O app importa o mesmo campo (`shared/appVersion.ts`). O `versionCode` continua no `build.gradle` | Decidido em 21/12/2026. Antes eram 0.0.1 no `package.json` e 1.0 no Android. Assim não entra dependência nativa nova (`react-native-device-info`) |
| O botão "Refazer onboarding (debug)" continua no fim da aba, só em debug | Ainda serve para testar o onboarding sem apagar os dados |
| Sem aviso de "alterações não salvas" ao voltar | Cada seção tem poucos campos. O padrão das telas de registro também é descartar ao voltar |

## Fora do escopo

- Backup (tarefa 33), "Em breve" (31), "Sugerir melhoria" (32) e o link da política de privacidade (38).

## Como foi verificado

- `settingsRules.test.ts`:
  - resumo das três seções, com carro, moto, GNV, flex e os 26 dias de C7;
  - a configuração volta igual depois de passar pelo rascunho;
  - custo fixo zero em branco e meta removida;
  - validação por seção com as mensagens do onboarding;
  - `goalWasSet`.
- Os testes do onboarding continuam passando com os campos extraídos.
- No emulador (Pixel 9 Pro, Android 17):
  - A aba mostra "Moto · Gasolina · 15 km/l · R$ 50,00/l", "99", "Custo fixo R$ 1.200,00/mês em 27 dias · Meta R$ 800,00" e "Versão 1.0.0".
  - A meta mudada para R$ 900,00 aparece no resumo.
  - 40 dias mostra "Informe de 1 a 31 dias.".
  - A configuração voltou aos valores originais e foi conferida no banco.
- `./gradlew :app:processDebugMainManifest` gera `android:versionName="1.0.0"`.
- `yarn typecheck`, `yarn lint` (só o aviso que já existia no `ChipSelector`) e
  `yarn test` passaram (347 testes).
