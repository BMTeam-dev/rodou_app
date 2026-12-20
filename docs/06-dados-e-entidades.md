# 06. Dados e entidades

Armazenamento local no aparelho (SQLite). Valores em dinheiro em **centavos (inteiro)**. Datas e horas em ISO 8601, no fuso local.

## Configuracao (registro único)

| Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|
| tipo_veiculo | enum `carro` \| `moto` | Sim | |
| combustivel | enum `gasolina` \| `etanol` \| `gnv` \| `flex` | Sim | |
| consumo_medio | decimal (1 casa) | Sim | km/l ou km/m³; > 0 |
| preco_combustivel_centavos | int | Sim | por litro ou m³; > 0 |
| plataformas | lista de enum | Sim | mín. 1 |
| custo_fixo_mensal_centavos | int | Não | ≥ 0; padrão 0 |
| dias_planejados_mes | int | Não | 1–31; padrão 26 |
| meta_mensal_centavos | int | Não | > 0 |
| onboarding_concluido | bool | Sim | |
| criado_em / atualizado_em | datetime | Sim | |

Plataformas (enum): `uber`, `99`, `indrive`, `ifood`, `rappi`, `loggi`, `outros`.

## Turno

| Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|
| id | uuid | Sim | |
| data | date | Sim | dia do início (RG3) |
| tipo_registro | enum `ao_vivo` \| `rapido` | Sim | |
| inicio | datetime | Ao vivo | |
| fim | datetime | Não | nulo = turno em andamento |
| duracao_minutos | int | Ao encerrar | calculado (ao vivo) ou informado (rápido) |
| km_inicial | int | Ao vivo | |
| km_final | int | Não | ≥ km_inicial |
| km_rodados | int | Ao encerrar | calculado (ao vivo) ou informado (rápido) |
| preco_combustivel_snapshot_centavos | int | Ao encerrar | snapshot (F2.3) |
| consumo_snapshot | decimal | Ao encerrar | snapshot (F2.3) |
| custo_combustivel_centavos | int | Ao encerrar | km_rodados × preço ÷ consumo, arredondado |
| criado_em / atualizado_em | datetime | Sim | |

Regra: no máximo **um** turno com `fim = nulo`.

## GanhoPlataforma

| Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|
| id | uuid | Sim | |
| turno_id | uuid → Turno | Sim | exclusão em cascata |
| plataforma | enum | Sim | |
| valor_centavos | int | Sim | ≥ 0 |

Regra: no máximo um registro por par (turno, plataforma).

## Abastecimento

| Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|
| id | uuid | Sim | |
| data | date | Sim | |
| valor_centavos | int | Sim | > 0 |
| quantidade | decimal (2 casas) | Sim | litros ou m³; > 0 |
| km_odometro | int | Não | |
| criado_em | datetime | Sim | |

## Despesa

| Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|
| id | uuid | Sim | |
| data | date | Sim | |
| categoria | enum | Sim | `alimentacao`, `lavagem`, `manutencao`, `pedagio`, `estacionamento`, `outros` |
| valor_centavos | int | Sim | > 0 |
| descricao | texto (até 100) | Não | |
| criado_em | datetime | Sim | |

## Armazenamento no SQLite

Os decimais não monetários são gravados como inteiros escalados:
`consumo_medio` vira `consumo_medio_decimos` (10,5 km/l = `105`),
`consumo_snapshot` vira `consumo_snapshot_decimos` e `quantidade` vira
`quantidade_centesimos`. Os motivos e as demais decisões de esquema estão em
`tarefas/08-banco-local.md`.

## Arredondamento

Os cálculos intermediários usam precisão decimal. O resultado em centavos é arredondado para o inteiro mais próximo (meio para cima).

## Formato do backup (JSON)

```json
{
  "app": "rodou",
  "versao_schema": 1,
  "exportado_em": "2026-12-17T18:00:00-03:00",
  "configuracao": { },
  "turnos": [ { "...": "...", "ganhos": [ ] } ],
  "abastecimentos": [ ],
  "despesas": [ ]
}
```
