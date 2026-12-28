# 11. Eventos de analytics

> **Status: [Confirmado]**, conforme C5 e C18 (`10-decisoes.md`). Conferido no app em 22/12/2026 (tarefa 37).

O que o app envia ao Firebase, com que valores e em que momento. Serve de base para a política de privacidade (tarefa 38) e para o formulário de Segurança de Dados da Play Store (tarefa 43).

**Regra:** nenhum evento leva valor em dinheiro, km, horas, datas dos registros, descrições nem dado que identifique a pessoa. Só contagens, categorias e sim/não.

Código: `src/services/analytics/analytics.service.ts`, uma função por evento. O teste ao lado falha se um evento levar um parâmetro fora desta lista.

## Resumo

| Evento | Parâmetros | Quando |
|---|---|---|
| `app_opened` | nenhum | O app é aberto do zero |
| `screen_view` | `screen_name`, `screen_class` | Uma tela aparece |
| `onboarding_concluido` | `vehicle_type`, `has_fixed_cost`, `has_goal` | A configuração inicial é salva |
| `meta_definida` | nenhum | Uma meta é criada ou muda de valor |
| `turno_iniciado` | nenhum | Um turno ao vivo começa |
| `turno_encerrado` | `platforms_count` | Um turno ao vivo é encerrado |
| `registro_rapido` | `platforms_count` | Um turno já encerrado é salvo |
| `abastecimento_registrado` | nenhum | Um abastecimento novo é salvo |
| `despesa_registrada` | `category` | Uma despesa nova é salva |
| `clicou_quero_recurso_pro` | `feature` | Primeiro toque em "Quero!" de cada recurso |
| `feedback_aberto` | nenhum | Toque em "Sugerir melhoria" |
| `backup_exportado` | nenhum | O seletor de compartilhamento do backup fecha |
| `backup_importado` | nenhum | Um backup substitui os dados |
| `app_exception` | `fatal`, `timestamp` | O app fecha por um erro. Quem envia é o React Native Firebase, não o nosso código |

## Valores dos parâmetros

| Parâmetro | Valores possíveis | Observação |
|---|---|---|
| `vehicle_type` | `carro`, `moto` | |
| `has_fixed_cost` | verdadeiro ou falso | Se informou custo fixo maior que zero. O valor não vai |
| `has_goal` | verdadeiro ou falso | Se definiu meta. O valor não vai |
| `platforms_count` | 0 a 7 | Quantas plataformas tiveram ganho **neste turno**, não quantas estão configuradas. Zero: turno sem ganhos. Quais são e quanto renderam não vai |
| `category` | `alimentacao`, `lavagem`, `manutencao`, `pedagio`, `estacionamento`, `outros` | O valor e a descrição não vão |
| `feature` | `relatorios`, `comparacao_plataformas`, `exportar_pdf`, `backup_nuvem` | |
| `fatal`, `timestamp` | `1` e a hora do erro | Só no `app_exception`. A mensagem do erro não vai no evento, só no Crashlytics |
| `screen_name`, `screen_class` | Nome da tela (tabela abaixo) | Os dois são iguais. O dia ou o id do registro aberto não vai |

No console, verdadeiro e falso aparecem como `1` e `0`.

### Nomes das telas

| `screen_name` | Tela |
|---|---|
| `Welcome` | Boas-vindas |
| `Onboarding` | Configuração inicial (um evento só para os 6 passos) |
| `Today` | Hoje |
| `History` | Histórico |
| `Settings` | Ajustes |
| `StartShift` | Iniciar turno |
| `CloseShift` | Encerrar turno |
| `EditShift` | Editar turno ao vivo |
| `QuickShift` | Turno já encerrado (novo ou edição) |
| `Refuel` | Abastecimento (novo ou edição) |
| `Expense` | Despesa (nova ou edição) |
| `DayDetail` | Detalhe do dia |
| `EditSettings` | Edição de uma seção de Ajustes |
| `HowWeCalculate` | Como calculamos |

## Fluxos

Os números são os de `04-fluxos.md`. Todo evento de registro sai **depois** de gravar no banco: se a gravação falhar, não há evento.

### Abrir o app

1. O app abre do zero: `app_opened`.
2. A primeira tela aparece: `screen_view` (`Welcome` no primeiro uso, `Today` depois).
3. Cada troca de tela ou de aba: `screen_view`.

Voltar ao app que ficou em segundo plano não gera `app_opened`.

### Fluxo 1: primeiro uso

1. "Começar": `screen_view` (`Onboarding`).
2. Passos do onboarding: nenhum evento. Quem desiste no meio aparece como `Onboarding` visto sem `onboarding_concluido`.
3. "Concluir" ou "Pular" no último passo: `onboarding_concluido`.
4. Se definiu meta: `meta_definida`, logo em seguida.
5. `screen_view` (`Today`).

### Fluxo 2: turno ao vivo

1. "Iniciar turno": `screen_view` (`StartShift`).
2. "Começar": `turno_iniciado` e `screen_view` (`Today`).
3. "Encerrar turno": `screen_view` (`CloseShift`).
4. "Salvar": `turno_encerrado` e `screen_view` (`Today`).

Num turno de mais de 16 horas, `turno_encerrado` só sai depois da confirmação.

### Fluxos 3, 4 e 5: botão "+"

| Opção | Ao abrir | Ao salvar |
|---|---|---|
| Turno já encerrado | `screen_view` (`QuickShift`) | `registro_rapido` |
| Abastecimento | `screen_view` (`Refuel`) | `abastecimento_registrado` |
| Despesa | `screen_view` (`Expense`) | `despesa_registrada` |

Abrir o menu "+" não gera evento.

### Fluxo 6: consultar, editar e excluir

Só `screen_view`. **Editar e excluir não geram evento**, para as contagens serem só de registros novos (H2). Trocar entre Semana e Mês ou navegar pelos períodos também não gera.

### Fluxo 7: backup

- **Exportar:** o seletor de compartilhamento abre e, quando fecha, sai `backup_exportado`, **mesmo se a pessoa cancelar**. O evento conta intenção de exportar, não arquivo entregue.
- **Importar:** `backup_importado` só depois de "Substituir" (Ajustes) ou "Restaurar" (Boas-vindas) e dos dados gravados. Arquivo recusado ou cancelado não gera evento.
- Restaurar nas Boas-vindas pula o onboarding, então **não** gera `onboarding_concluido`.

### Ajustes

- **Custo fixo e meta:** `meta_definida` ao salvar uma meta nova ou com outro valor. Salvar sem mudar a meta, ou tirar a meta, não gera.
- **"Quero!":** `clicou_quero_recurso_pro`, uma vez por recurso em cada instalação.
- **"Sugerir melhoria":** `feedback_aberto` no toque, antes de abrir o e-mail. Não diz se a mensagem foi enviada, e o texto nunca passa pelo Firebase.

## O que cada evento ajuda a medir

| Pergunta | Eventos |
|---|---|
| H2: aceitam registrar turnos? | `turno_encerrado` + `registro_rapido` por usuário por semana |
| H3: continuam usando? | Retenção D7 e D30, calculada pelo Firebase |
| H4: querem o Pro? | Usuários com `clicou_quero_recurso_pro`, por `feature` |
| O onboarding funciona? | `Onboarding` visto → `onboarding_concluido` |

Para ver `feature`, `category`, `platforms_count` e os outros parâmetros nos relatórios, cadastre cada um como dimensão ou métrica personalizada no Google Analytics. Vale fazer isso antes do lançamento: o cadastro não vale para eventos antigos.

## O que o Firebase envia sozinho

- **Eventos automáticos:** vimos `first_open`, `session_start` e `user_engagement` (tempo com o app na tela). O Firebase tem outros, como atualização do app.
- **Em todo evento:** a tela atual, o identificador da instalação (`app_instance_id`), dados técnicos do aparelho (modelo, versão do Android, idioma) e a versão do app. O país e a região aproximada vêm da conexão.

O identificador é da instalação, não da pessoa: desinstalar e instalar de novo gera outro.

**Desligado (C18)**, em `firebase.json` e no `AndroidManifest.xml`:

- ID de publicidade e as permissões de anúncio (`AD_ID`, `ACCESS_ADSERVICES_AD_ID`, `ACCESS_ADSERVICES_ATTRIBUTION`);
- ID do Android (`ANDROID_ID`);
- uso dos dados para anúncios e personalização;
- `screen_view` automático, que contaria a tela nativa além das nossas.

## Desligar as estatísticas

Em Ajustes, "Estatísticas de uso" desliga todos os eventos deste documento, inclusive os automáticos (C19). A escolha continua valendo depois de fechar o app. Quem desliga some das métricas, e desligar não gera evento.

## Relatórios de erro (Crashlytics)

Não são eventos de analytics, mas também saem do aparelho. Cada um leva a mensagem do erro, onde ele aconteceu no código, dados técnicos do aparelho e um rótulo da ação, como `refuel_save` ou `today_load`.

- As mensagens escritas pelo app não levam valor, km, data nem nome de arquivo.
- As do banco citam a tabela, a coluna ou a regra recusada, não o valor.
- Erros de regra mostrados à pessoa ("O km final não pode ser menor...") não são enviados.
- Em debug, nada é enviado.
- A chave "Estatísticas de uso" não desliga estes relatórios.

## Ao criar ou mudar um evento

1. Crie a função em `analytics.service.ts`, montando os parâmetros campo a campo.
2. Atualize a tabela de `__tests__/analytics.service.test.ts`.
3. Atualize este documento e a lista de `07-arquitetura-tecnica.md`.
4. Se for um dado novo, revise a política de privacidade (projeto `rodou_app_privacy_page`) e o formulário da Play Store.

## Como conferir os eventos

Com o app aberto num emulador ou aparelho:

```sh
adb shell setprop log.tag.FA VERBOSE
adb shell setprop log.tag.FA-SVC VERBOSE
adb shell setprop debug.firebase.analytics.app com.bmteam.rodou   # liga o DebugView
adb logcat -s FA:V FA-SVC:V | grep "Logging event"
```

Para desligar o DebugView: `adb shell setprop debug.firebase.analytics.app .none.`
