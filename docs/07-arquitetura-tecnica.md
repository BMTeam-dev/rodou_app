# 07. Arquitetura técnica

> **Status: [Confirmado]** em 2026-12-19 (ver `10-decisoes.md`, C4 e C5). O detalhe de como o código é organizado e de como adicionar uma tela fica no `CLAUDE.md` da raiz.

## Requisitos técnicos (independentes da stack)

- Android 8.0 (API 26) ou superior. [Sugestão]
- Funciona 100% offline; sem backend no MVP.
- Inicia em menos de 2 s em celular intermediário.
- Dados locais em SQLite, com migrações versionadas.
- Dinheiro em centavos inteiros (RG1).
- Toda a lógica de cálculo isolada da interface e coberta por testes unitários.
- Idioma único: português (Brasil).

## Stack

| Camada | Escolha |
|---|---|
| Framework | React Native 0.87 (New Architecture) + TypeScript |
| Banco local | SQLite com `@op-engineering/op-sqlite` (C6) |
| Estado de app | Redux Toolkit + redux-persist (MMKV), só para flags e preferências |
| Navegação | React Navigation 7 (stack + abas) |
| Interface | React Native Paper + styled-components |
| Analytics | Firebase Analytics (anônimo, sem login) |
| Erros | Firebase Crashlytics |

## Organização do código

Segue o padrão do projeto player-2:

```
src/
  App.tsx         # providers, navegação, screen_view do analytics
  configs/        # cores e tema
  navigation/     # tipos das telas, stack raiz, abas
  redux/          # flags e preferências persistidas (não os dados do produto)
  services/       # analytics, crashReporting e, depois, o banco local
  shared/         # dinheiro (centavos), formatação e componentes reutilizáveis
  domain/
    calculations/ # funções puras de lucro (F2.3, F5, F6), com testes
  features/       # uma pasta por tela ou grupo de telas
    welcome/ onboarding/ today/ history/ settings/ ...
```

## Princípios

- **Cálculos como funções puras** em `src/domain/calculations`, sem dependência de banco ou interface.
- As telas não acessam o banco diretamente; usam os services (`src/services/`).
- Analytics atrás de uma interface própria, para poder trocar ou desligar o provedor (`src/services/analytics/analytics.service.ts`).

## Eventos de analytics

`onboarding_concluido`, `turno_iniciado`, `turno_encerrado`, `registro_rapido`, `abastecimento_registrado`, `despesa_registrada`, `meta_definida`, `clicou_quero_recurso_pro` (com o nome do recurso em `feature`: `relatorios`, `comparacao_plataformas`, `exportar_pdf` ou `backup_nuvem`; uma vez por recurso em cada aparelho), `feedback_aberto`, `backup_exportado`, `backup_importado`.

`app_opened` e `screen_view` medem abertura e telas vistas.

Os eventos **não** carregam valores financeiros nem dados pessoais. Parâmetros, valores e o momento de cada um: [`11-eventos-analytics.md`](11-eventos-analytics.md).
