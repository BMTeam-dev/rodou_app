# Tarefa 9: Repositórios por entidade

**Concluída em 20/12/2026.** Código em `src/services/database/`
(`*Repository.ts`, `models.ts`, `errors.ts`, `validation.ts`,
`repositories.ts`).

## Contexto

Dar às telas um jeito de ler e gravar os dados de `docs/06` sem SQL e sem
acesso direto ao banco (`docs/07`), sobre a camada da tarefa 8.

## Decisões

| Decisão | Motivo |
|---|---|
| Um repositório por entidade (`config`, `shifts`, `refuels`, `expenses`), criados por fábrica `createXRepository(db, now)` e reunidos em `createRepositories`; o app usa `getRepositories()` | A fábrica recebe a conexão, e os testes passam o SQLite do Node. `now` é injetável para fixar `criado_em`/`atualizado_em` nos testes |
| Tipos do app em inglês (`Shift`, `durationMinutes`), valores de enum em português (`'ao_vivo'`, `'carro'`) | CLAUDE.md: código em inglês. Os valores dos enums são dados, iguais aos do banco, do backup e do analytics (`vehicle_type: 'carro'`) |
| Consumo e quantidade expostos como inteiros escalados (`averageConsumptionTenths`, `quantityHundredths`) e não como `10.5` | O cálculo do custo de combustível (F2.3) vai dividir por eles; manter inteiros até o domínio evita erro de ponto flutuante. A tela converte só para mostrar e ao ler o que foi digitado (como já se faz com centavos). **Muda o que foi dito no planejamento** (`averageConsumption: 10.5`) |
| O custo de combustível (F2.3) chega pronto, calculado por quem chama | CLAUDE.md: cálculo de lucro só em funções puras de `domain/calculations` (tarefa 13), nunca no service |
| Km rodados e duração de um turno ao vivo são derivados no repositório (fim − início) | São derivações diretas, não cálculo de lucro; derivar aqui impede gravar valores que se contradizem (ex: km rodados ≠ km final − km inicial) |
| Duração em minutos inteiros, descartando os segundos | `docs/06` guarda `duracao_minutos` inteiro |
| Data do turno ao vivo = data local do início (`toLocalIsoDate(startedAt)`), sem a tela informar | RG3, garantida num lugar só |
| Edição separada por situação: `updateOpen` (em andamento: só início e km inicial), `updateClosedLive` (ao vivo encerrado), `updateQuick` (registro rápido) | Cada situação tem campos e regras diferentes; um `update` genérico aceitaria combinações inválidas. O snapshot de preço e consumo nunca muda na edição (F2.3) |
| Ganhos gravados na mesma transação do turno, substituindo a lista inteira na edição | Encerrar e editar são uma operação só: se um ganho falhar, nada fica gravado pela metade |
| Lista de ganhos vazia é aceita | F2.1 permite turno com faturamento zero. Exigir "uma entrada por plataforma do onboarding" é regra de tela |
| Validação antes de gravar (plataformas válidas e sem repetição, km final ≥ inicial, fim ≥ início, duração > 0, descrição ≤ 100), com o banco como última barreira | O erro do SQLite não diz qual regra quebrou. A plataforma dentro da lista JSON da configuração só pode ser validada aqui (pendência da tarefa 8) |
| `RecordError` com `code` estável e mensagem em português | A tela decide pelo `code` e mostra a mensagem; o erro cru do SQLite nunca chega à pessoa. O conflito do índice "um turno em andamento" também vira `SHIFT_ALREADY_OPEN` |
| Descrição da despesa aparada; só espaços = não informada; limite de 100 contado em caracteres, não em unidades UTF-16 | Igual ao `length()` do SQLite: um emoji conta 1 |
| O repositório de abastecimento **não** atualiza o preço na configuração | F3 manda atualizar `preco = valor ÷ quantidade`, mas isso é um cálculo (`domain/calculations`) e o abastecimento está ligado à S6, ainda [Sugestão]. Quem orquestra o fluxo de salvar (feature do abastecimento) chama o cálculo e o `config.save`. **Revisto na tarefa 22:** `createUpdatingFuelPrice` grava os dois numa transação, com o preço já calculado |
| Listagens por intervalo de datas inclusivo (`listByDateRange(from, to)`) | Dia, semana e mês viram intervalos na tarefa 10; o repositório não precisa saber qual é qual |
| `getLastEndKm()`: km final do turno ao vivo encerrado mais recente | Pré-preenchimento do km inicial (F2.1). Registro rápido não tem odômetro |

## Fora do escopo

- F2.3 e o preço por abastecimento como funções puras (tarefa 13).
- Intervalos de semana e mês (tarefa 10).
- Confirmação de exclusão (RG5) e aviso de turno com mais de 16 horas (F2.1): são da tela.
- `onboarding_concluido` existe no banco e no Redux (`persisted.onboardingCompleted`). Decidir qual manda fica para a tarefa do onboarding (16).

## Como foi verificado

- 33 testes novos nos repositórios (Jest, SQLite do Node): ciclo completo de turno ao vivo e rápido, RG3 na meia-noite, um turno em andamento, rollback quando um ganho falha, edição mantendo o snapshot, validações e códigos de erro, CRUD de abastecimento e despesa, configuração mantendo `criado_em`.
- No emulador (op-sqlite), num banco descartável: um `RecordError` lançado dentro da transação chega com `name` e `code` preservados (`SHIFT_ALREADY_OPEN`, `END_KM_BELOW_START`, `SHIFT_NOT_OPEN`), o encerramento grava km rodados e ganhos, e a despesa apara a descrição.
- `yarn typecheck`, `yarn lint` e `yarn test` (74 testes) passaram.
