# Tarefa 7: Biblioteca de SQLite

**Concluída em 20/12/2026** (PR #2). Decisão de produto registrada em
`docs/10-decisoes.md` como **C6**.

## Contexto

`docs/07` pedia SQLite local com migrações versionadas, mas a biblioteca
estava marcada como [Pendente].

## Decisões

| Decisão | Motivo |
|---|---|
| `@op-engineering/op-sqlite` | Acesso via JSI, feito para a New Architecture. Sem dependência do Expo, licença MIT. É a mais usada entre as opções sem Expo (~584 mil downloads por semana) e é mantida ativamente. Tem SQLCipher e reactive queries para o futuro |
| `react-native-nitro-sqlite` como plano B | Também serve e usa o Nitro, que já está no projeto, mas tem adoção cerca de 40 vezes menor |
| Descartadas: `expo-sqlite`, `react-native-quick-sqlite`, `react-native-sqlite-storage` | Exige o Expo / descontinuada / parada desde 2025 e feita para a arquitetura antiga |
| Migrações próprias com `PRAGMA user_version` | Nenhuma das bibliotecas traz migrações prontas, e isso evita outra dependência (implementado na tarefa 8) |
| SQLite em vez de MMKV para os dados do produto | Os dados são relacionais e precisam de consultas por período, restrições, cascata e transações. O MMKV continua só para flags e preferências |

## Como foi verificado

- Build no emulador Pixel 9 Pro (Android 17, RN 0.87.1): `SELECT sqlite_version()` retornou `3.55.0`, e um insert dentro de uma transação seguido de agregação deu o resultado esperado.
- O APK de debug (arm64) foi de 59 MB para 82 MB.
