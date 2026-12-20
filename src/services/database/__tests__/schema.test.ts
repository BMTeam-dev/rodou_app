import { initializeDatabase } from '../initializeDatabase';
import { runMigrations } from '../migrate';
import { migrations } from '../migrations';
import { openNodeSqliteConnection } from '../testing/nodeSqliteConnection';
import type { DatabaseConnection, SqlValue } from '../types';

const NOW = '2026-12-20T11:00:00-03:00';

let db: DatabaseConnection;

beforeEach(async () => {
  db = await initializeDatabase(openNodeSqliteConnection());
});

afterEach(() => {
  db.close();
});

const insert = (table: string, values: Record<string, SqlValue>) => {
  const columns = Object.keys(values);
  return db.execute(
    `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')}) RETURNING id`,
    Object.values(values),
  );
};

const validConfig = {
  id: 1,
  tipo_veiculo: 'carro',
  combustivel: 'gasolina',
  consumo_medio_decimos: 105,
  preco_combustivel_centavos: 629,
  plataformas: JSON.stringify(['uber', '99']),
  criado_em: NOW,
  atualizado_em: NOW,
};

const liveShift = (overrides: Record<string, SqlValue> = {}) =>
  insert('turno', {
    data: '2026-12-20',
    tipo_registro: 'ao_vivo',
    inicio: NOW,
    km_inicial: 1000,
    criado_em: NOW,
    atualizado_em: NOW,
    ...overrides,
  });

const closedFields = {
  fim: '2026-12-20T19:00:00-03:00',
  km_final: 1150,
  duracao_minutos: 480,
  km_rodados: 150,
  preco_combustivel_snapshot_centavos: 629,
  consumo_snapshot_decimos: 105,
  custo_combustivel_centavos: 8986,
};

const quickShift = () =>
  insert('turno', {
    data: '2026-12-20',
    tipo_registro: 'rapido',
    duracao_minutos: 300,
    km_rodados: 90,
    preco_combustivel_snapshot_centavos: 629,
    consumo_snapshot_decimos: 105,
    custo_combustivel_centavos: 5391,
    criado_em: NOW,
    atualizado_em: NOW,
  });

const count = async (table: string) => Number((await db.execute(`SELECT COUNT(*) AS n FROM ${table}`))[0].n);

describe('migrações', () => {
  it('leva o banco novo até a última versão', async () => {
    const [row] = await db.execute('PRAGMA user_version');
    expect(row.user_version).toBe(migrations.length);
  });

  it('não roda de novo o que já foi aplicado', async () => {
    await expect(runMigrations(db, migrations)).resolves.toBe(migrations.length);
  });

  it('cria as tabelas de docs/06', async () => {
    const rows = await db.execute("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name");
    expect(rows.map(r => r.name)).toEqual(['abastecimento', 'configuracao', 'despesa', 'ganho_plataforma', 'turno']);
  });

  it('desfaz a migração inteira se um comando falhar', async () => {
    const broken = [
      ...migrations,
      { version: migrations.length + 1, statements: ['CREATE TABLE nova (id INTEGER)', 'SINTAXE INVALIDA'] },
    ];
    await expect(runMigrations(db, broken)).rejects.toThrow();
    expect(await db.execute("SELECT name FROM sqlite_master WHERE name = 'nova'")).toHaveLength(0);
    const [row] = await db.execute('PRAGMA user_version');
    expect(row.user_version).toBe(migrations.length);
  });

  it('recusa migração fora de sequência', async () => {
    const gap = [...migrations, { version: migrations.length + 2, statements: [] }];
    await expect(runMigrations(db, gap)).rejects.toThrow('fora de sequência');
  });
});

describe('configuracao', () => {
  it('aceita um registro válido, com os padrões de docs/06', async () => {
    await insert('configuracao', validConfig);
    const [row] = await db.execute('SELECT * FROM configuracao');
    expect(row.custo_fixo_mensal_centavos).toBe(0);
    expect(row.onboarding_concluido).toBe(0);
    expect(row.dias_planejados_mes).toBeNull();
  });

  it('é registro único', async () => {
    await insert('configuracao', validConfig);
    await expect(insert('configuracao', { ...validConfig, id: 2 })).rejects.toThrow();
  });

  it.each([
    ['tipo de veículo fora do enum', { tipo_veiculo: 'caminhao' }],
    ['consumo zero', { consumo_medio_decimos: 0 }],
    ['preço zero', { preco_combustivel_centavos: 0 }],
    ['nenhuma plataforma', { plataformas: '[]' }],
    ['plataformas que não são lista', { plataformas: '"uber"' }],
    ['custo fixo negativo', { custo_fixo_mensal_centavos: -1 }],
    ['dias planejados acima de 31', { dias_planejados_mes: 32 }],
    ['meta zero', { meta_mensal_centavos: 0 }],
    ['dinheiro com casas decimais (RG1)', { preco_combustivel_centavos: 629.5 }],
  ])('recusa %s', async (_, override) => {
    await expect(insert('configuracao', { ...validConfig, ...override })).rejects.toThrow();
  });
});

describe('turno', () => {
  it('gera um uuid v4 quando o id não é informado', async () => {
    const [row] = await liveShift();
    expect(row.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it('permite no máximo um turno em andamento', async () => {
    await liveShift();
    await expect(liveShift()).rejects.toThrow();
  });

  it('permite novo turno depois de encerrar o anterior', async () => {
    await liveShift(closedFields);
    await expect(liveShift()).resolves.toHaveLength(1);
  });

  it('registro rápido não conta como turno em andamento', async () => {
    await liveShift();
    await quickShift();
    await quickShift();
    expect(await count('turno')).toBe(3);
  });

  it('turno ao vivo exige início e km inicial', async () => {
    await expect(liveShift({ inicio: null })).rejects.toThrow();
    await expect(liveShift({ km_inicial: null })).rejects.toThrow();
  });

  it('turno encerrado exige os campos calculados ao encerrar', async () => {
    await expect(liveShift({ ...closedFields, custo_combustivel_centavos: null })).rejects.toThrow();
  });

  it('km final não pode ser menor que o inicial', async () => {
    await expect(liveShift({ ...closedFields, km_final: 999 })).rejects.toThrow();
  });

  it('recusa data fora do formato AAAA-MM-DD', async () => {
    await expect(liveShift({ data: '20/12/2026' })).rejects.toThrow();
  });
});

describe('ganho_plataforma', () => {
  it('um ganho por par (turno, plataforma)', async () => {
    const [shift] = await quickShift();
    await insert('ganho_plataforma', { turno_id: shift.id, plataforma: 'uber', valor_centavos: 15000 });
    await insert('ganho_plataforma', { turno_id: shift.id, plataforma: '99', valor_centavos: 8000 });
    await expect(
      insert('ganho_plataforma', { turno_id: shift.id, plataforma: 'uber', valor_centavos: 100 }),
    ).rejects.toThrow();
  });

  it('é excluído junto com o turno', async () => {
    const [shift] = await quickShift();
    await insert('ganho_plataforma', { turno_id: shift.id, plataforma: 'uber', valor_centavos: 15000 });
    await db.execute('DELETE FROM turno WHERE id = ?', [shift.id]);
    expect(await count('ganho_plataforma')).toBe(0);
  });

  it('não aceita turno inexistente', async () => {
    await expect(
      insert('ganho_plataforma', { turno_id: 'nao-existe', plataforma: 'uber', valor_centavos: 100 }),
    ).rejects.toThrow();
  });

  it('recusa plataforma fora do enum e valor negativo', async () => {
    const [shift] = await quickShift();
    await expect(
      insert('ganho_plataforma', { turno_id: shift.id, plataforma: 'bolt', valor_centavos: 100 }),
    ).rejects.toThrow();
    await expect(
      insert('ganho_plataforma', { turno_id: shift.id, plataforma: 'uber', valor_centavos: -1 }),
    ).rejects.toThrow();
  });
});

describe('abastecimento e despesa', () => {
  it('aceitam registros válidos', async () => {
    await insert('abastecimento', {
      data: '2026-12-20',
      valor_centavos: 20000,
      quantidade_centesimos: 3180,
      criado_em: NOW,
    });
    await insert('despesa', {
      data: '2026-12-20',
      categoria: 'alimentacao',
      valor_centavos: 2500,
      descricao: 'Almoço',
      criado_em: NOW,
    });
    expect(await count('abastecimento')).toBe(1);
    expect(await count('despesa')).toBe(1);
  });

  it('abastecimento recusa valor ou quantidade zero', async () => {
    const base = { data: '2026-12-20', valor_centavos: 20000, quantidade_centesimos: 3180, criado_em: NOW };
    await expect(insert('abastecimento', { ...base, valor_centavos: 0 })).rejects.toThrow();
    await expect(insert('abastecimento', { ...base, quantidade_centesimos: 0 })).rejects.toThrow();
  });

  it('despesa recusa categoria fora do enum e descrição acima de 100 caracteres', async () => {
    const base = { data: '2026-12-20', categoria: 'pedagio', valor_centavos: 1000, criado_em: NOW };
    await expect(insert('despesa', { ...base, categoria: 'multa' })).rejects.toThrow();
    await expect(insert('despesa', { ...base, descricao: 'x'.repeat(101) })).rejects.toThrow();
    await expect(insert('despesa', { ...base, descricao: 'x'.repeat(100) })).resolves.toHaveLength(1);
  });
});
