import type { Migration } from '../migrate';

// Esquema inicial de docs/06. Nomes de tabela e coluna em português, iguais
// aos de docs/06 e às chaves do backup JSON, para exportar e importar sem
// tradução.
//
// - STRICT: sem ele o SQLite aceita 10.5 numa coluna INTEGER e guarda como
//   REAL. Com ele, um valor quebrado em centavos é recusado (RG1).
// - Decimais (consumo com 1 casa, quantidade com 2) ficam como inteiros
//   escalados (`_decimos`, `_centesimos`): o custo de combustível (F2.3)
//   divide por eles, e ponto flutuante erraria o arredondamento em centavos.
// - Datas: `data` = 'AAAA-MM-DD' (dia local, RG3); data e hora = ISO 8601 com
//   o fuso (ex: 2026-12-20T11:00:00-03:00), geradas em `shared/localDateTime`.

// UUID v4 gerado pelo próprio SQLite: o Hermes não tem `crypto.randomUUID` e
// assim evitamos outra dependência nativa. `random() & 3` escolhe o dígito
// da variante (8, 9, a ou b); `abs(random())` estouraria no menor inteiro.
const UUID_V4 =
  "(lower(hex(randomblob(4))) || '-' || lower(hex(randomblob(2))) || '-4' || " +
  "substr(lower(hex(randomblob(2))), 2) || '-' || substr('89ab', 1 + (random() & 3), 1) || " +
  "substr(lower(hex(randomblob(2))), 2) || '-' || lower(hex(randomblob(6))))";

const DATE_CHECK = (column: string) => `${column} GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'`;

const PLATFORMS = "('uber', '99', 'indrive', 'ifood', 'rappi', 'loggi', 'outros')";

export const migration001: Migration = {
  version: 1,
  statements: [
    // Registro único: o CHECK no id impede uma segunda linha.
    `CREATE TABLE configuracao (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      tipo_veiculo TEXT NOT NULL CHECK (tipo_veiculo IN ('carro', 'moto')),
      combustivel TEXT NOT NULL CHECK (combustivel IN ('gasolina', 'etanol', 'gnv', 'flex')),
      consumo_medio_decimos INTEGER NOT NULL CHECK (consumo_medio_decimos > 0),
      preco_combustivel_centavos INTEGER NOT NULL CHECK (preco_combustivel_centavos > 0),
      plataformas TEXT NOT NULL CHECK (
        json_valid(plataformas) AND json_type(plataformas) = 'array' AND json_array_length(plataformas) >= 1
      ),
      custo_fixo_mensal_centavos INTEGER NOT NULL DEFAULT 0 CHECK (custo_fixo_mensal_centavos >= 0),
      -- Sem padrão: o "26" de docs/03 (F1) ainda é [Sugestão] (S4).
      dias_planejados_mes INTEGER CHECK (dias_planejados_mes BETWEEN 1 AND 31),
      meta_mensal_centavos INTEGER CHECK (meta_mensal_centavos > 0),
      onboarding_concluido INTEGER NOT NULL DEFAULT 0 CHECK (onboarding_concluido IN (0, 1)),
      criado_em TEXT NOT NULL,
      atualizado_em TEXT NOT NULL
    ) STRICT`,

    `CREATE TABLE turno (
      id TEXT PRIMARY KEY NOT NULL DEFAULT ${UUID_V4},
      data TEXT NOT NULL CHECK (${DATE_CHECK('data')}),
      tipo_registro TEXT NOT NULL CHECK (tipo_registro IN ('ao_vivo', 'rapido')),
      inicio TEXT,
      fim TEXT,
      duracao_minutos INTEGER CHECK (duracao_minutos >= 0),
      km_inicial INTEGER CHECK (km_inicial >= 0),
      km_final INTEGER,
      km_rodados INTEGER CHECK (km_rodados >= 0),
      preco_combustivel_snapshot_centavos INTEGER CHECK (preco_combustivel_snapshot_centavos > 0),
      consumo_snapshot_decimos INTEGER CHECK (consumo_snapshot_decimos > 0),
      custo_combustivel_centavos INTEGER CHECK (custo_combustivel_centavos >= 0),
      criado_em TEXT NOT NULL,
      atualizado_em TEXT NOT NULL,
      CHECK (km_final IS NULL OR km_final >= km_inicial),
      CHECK (tipo_registro <> 'ao_vivo' OR (inicio IS NOT NULL AND km_inicial IS NOT NULL)),
      -- Os campos "Ao encerrar" de docs/06 são obrigatórios em todo turno que
      -- não seja um ao vivo ainda em andamento.
      CHECK (
        (tipo_registro = 'ao_vivo' AND fim IS NULL)
        OR (
          duracao_minutos IS NOT NULL AND km_rodados IS NOT NULL
          AND preco_combustivel_snapshot_centavos IS NOT NULL AND consumo_snapshot_decimos IS NOT NULL
          AND custo_combustivel_centavos IS NOT NULL
        )
      )
    ) STRICT`,
    // Índice único parcial: todas as linhas do filtro têm o mesmo valor
    // ('ao_vivo'), então cabe no máximo uma, ou seja, no máximo um turno em
    // andamento (docs/06). Um registro rápido nunca conta como em andamento.
    `CREATE UNIQUE INDEX turno_um_em_andamento ON turno (tipo_registro)
      WHERE tipo_registro = 'ao_vivo' AND fim IS NULL`,
    'CREATE INDEX turno_por_data ON turno (data)',

    `CREATE TABLE ganho_plataforma (
      id TEXT PRIMARY KEY NOT NULL DEFAULT ${UUID_V4},
      turno_id TEXT NOT NULL REFERENCES turno (id) ON DELETE CASCADE,
      plataforma TEXT NOT NULL CHECK (plataforma IN ${PLATFORMS}),
      valor_centavos INTEGER NOT NULL CHECK (valor_centavos >= 0),
      UNIQUE (turno_id, plataforma)
    ) STRICT`,

    `CREATE TABLE abastecimento (
      id TEXT PRIMARY KEY NOT NULL DEFAULT ${UUID_V4},
      data TEXT NOT NULL CHECK (${DATE_CHECK('data')}),
      valor_centavos INTEGER NOT NULL CHECK (valor_centavos > 0),
      quantidade_centesimos INTEGER NOT NULL CHECK (quantidade_centesimos > 0),
      km_odometro INTEGER CHECK (km_odometro >= 0),
      criado_em TEXT NOT NULL
    ) STRICT`,
    'CREATE INDEX abastecimento_por_data ON abastecimento (data)',

    `CREATE TABLE despesa (
      id TEXT PRIMARY KEY NOT NULL DEFAULT ${UUID_V4},
      data TEXT NOT NULL CHECK (${DATE_CHECK('data')}),
      categoria TEXT NOT NULL CHECK (
        categoria IN ('alimentacao', 'lavagem', 'manutencao', 'pedagio', 'estacionamento', 'outros')
      ),
      valor_centavos INTEGER NOT NULL CHECK (valor_centavos > 0),
      descricao TEXT CHECK (descricao IS NULL OR length(descricao) <= 100),
      criado_em TEXT NOT NULL
    ) STRICT`,
    'CREATE INDEX despesa_por_data ON despesa (data)',
  ],
};
