# Tarefa 8: Camada de banco local

**Concluída em 20/12/2026.** Código em `src/services/database/`.

## Contexto

Criar o banco SQLite de `docs/06` com a op-sqlite (C6): migrações
versionadas, tabelas, restrições, ids e datas.

## Decisões

| Decisão | Motivo |
|---|---|
| Nomes de tabela e coluna em português, iguais aos de `docs/06` | O backup JSON (`docs/06`) usa esses nomes; exportar e importar fica sem tradução. O código TypeScript em volta continua em inglês (CLAUDE.md) |
| Tabelas `STRICT` | Sem isso, o SQLite aceita `10.5` numa coluna `INTEGER` e guarda como real. Com `STRICT`, dinheiro quebrado em centavos é recusado pelo próprio banco (RG1) |
| Decimais guardados como inteiros escalados: `consumo_medio_decimos`, `consumo_snapshot_decimos`, `quantidade_centesimos` | O custo de combustível (F2.3) divide por esses valores; com ponto flutuante, o arredondamento em centavos pode errar. 10,5 km/l = `105` |
| `dias_planejados_mes` opcional e **sem padrão** | O padrão de 26 dias é [Sugestão] em `docs/03` (F1, S4). Quando a S4 for decidida, o padrão entra no cálculo ou numa migração nova |
| `plataformas` da configuração como lista JSON numa coluna, com `CHECK` de lista com pelo menos 1 item | É uma lista pequena, sempre lida inteira. Os valores do enum dentro da lista são validados no repositório (tarefa 9), porque um `CHECK` não pode percorrer a lista |
| Configuração como registro único (`id = 1` com `CHECK`) | `docs/06`: "registro único" |
| No máximo um turno em andamento: índice único parcial em `turno` onde `tipo_registro = 'ao_vivo' AND fim IS NULL` | O banco garante a regra de `docs/06` mesmo se a tela tiver bug. O registro rápido não tem `fim` e nunca conta como em andamento |
| Turno não em andamento exige os campos "Ao encerrar" (`CHECK`) | `docs/06` marca duração, km rodados, snapshots e custo como obrigatórios ao encerrar; vale para o turno ao vivo encerrado e para o registro rápido |
| `ganho_plataforma` com `UNIQUE (turno_id, plataforma)` e `ON DELETE CASCADE` | Regras de `docs/06` |
| `PRAGMA foreign_keys = ON` em toda conexão (`initializeDatabase`) | O SQLite vem com chave estrangeira desligada, e a opção não fica salva no arquivo. Sem ela, a cascata não roda |
| UUID v4 gerado pelo SQLite (`DEFAULT` com `randomblob`) | O Hermes não tem `crypto.randomUUID`; evita uma dependência nativa. O `INSERT ... RETURNING id` devolve o id criado. O backup importado pode informar o id explicitamente |
| Datas: `data` como `AAAA-MM-DD` (com `CHECK` de formato); data e hora em ISO 8601 com o fuso (`2026-12-20T11:00:00-03:00`), por `shared/localDateTime.ts` | `docs/06` pede ISO 8601 no fuso local. `toISOString()` devolve em UTC e jogaria um turno das 22h para o dia seguinte (RG3) |
| Versão do esquema em `PRAGMA user_version`; cada migração roda numa transação junto com a troca de versão | Sem tabela extra. Se o app fechar no meio, nada fica pela metade. Migração fora de sequência é recusada |
| Migração publicada nunca é editada; mudança = migração nova | O aparelho que já rodou a versão N não roda a N de novo |
| Interface `DatabaseConnection` com duas implementações: op-sqlite (app) e `node:sqlite` (testes) | A op-sqlite é nativa e não roda no Jest. Os testes rodam as **mesmas** migrações e restrições num SQLite real em memória |
| `initializeDatabase` separado de `database.service.ts` | Os testes importam a inicialização sem carregar a op-sqlite |
| Fuso dos testes fixo em `America/Sao_Paulo` (`jest.config.js`) | Trocar `process.env.TZ` dentro de um teste não tem efeito no Jest; sem isso, o resultado dependeria da máquina |
| `getDatabase()`: uma conexão para o app todo, aberta e migrada na primeira chamada; se falhar, tenta de novo na próxima | Evita abrir o arquivo várias vezes e não deixa o app preso num erro de abertura |

## Fora do escopo (próximas tarefas)

- Repositórios por entidade e validação dos valores do enum dentro de `plataformas` (tarefa 9).
- Funções de dia, semana e mês (tarefa 10); `shared/localDateTime.ts` tem só o necessário para gravar.
- Onde chamar `getDatabase()` na inicialização do app: entra com a primeira tela que usar o banco.

## Como foi verificado

- `src/services/database/__tests__/schema.test.ts` (31 testes no SQLite do Node): migração até a última versão, idempotência, rollback de migração quebrada, sequência, todas as restrições de `docs/06`, cascata, unicidade, UUID v4, recusa de centavos quebrados.
- `src/shared/__tests__/localDateTime.test.ts`: data local x UTC, formato e deslocamentos positivos, negativos e de meia hora.
- No emulador (op-sqlite, SQLite 3.55.0): `user_version = 1`, `foreign_keys = 1`, as 5 tabelas e os 4 índices criados, e um insert com `RETURNING id` dentro de uma transação gerou um UUID v4.
- `yarn typecheck`, `yarn lint` e `yarn test` passaram.
