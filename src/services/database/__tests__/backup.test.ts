import {
  BACKUP_SCHEMA_VERSION,
  BackupError,
  buildBackup,
  MAX_BACKUP_NUMBER,
  parseBackup,
  type BackupFile,
} from '../backupFormat';
import { initializeDatabase } from '../initializeDatabase';
import { createRepositories, type Repositories } from '../repositories';
import { openNodeSqliteConnection } from '../testing/nodeSqliteConnection';
import type { DatabaseConnection } from '../types';

let db: DatabaseConnection;
let repos: Repositories;
let now: Date;

const open = async () => {
  const connection = await initializeDatabase(openNodeSqliteConnection());
  return { connection, repositories: createRepositories(connection, () => now) };
};

beforeEach(async () => {
  now = new Date('2026-12-20T15:00:00Z');
  ({ connection: db, repositories: repos } = await open());
});

afterEach(() => {
  db.close();
});

const snapshot = { fuelPriceSnapshotCents: 629, consumptionSnapshotTenths: 105 };

// Um pouco de tudo: configuração, turno ao vivo encerrado, registro rápido,
// turno em andamento, abastecimento e despesas (com e sem descrição).
async function fillDatabase(target: Repositories) {
  await target.config.save({
    vehicleType: 'carro',
    fuelType: 'flex',
    averageConsumptionTenths: 105,
    fuelPriceCents: 629,
    platforms: ['uber', '99'],
    fixedMonthlyCostCents: 120000,
    plannedDaysPerMonth: 27,
    monthlyGoalCents: null,
    onboardingCompleted: true,
  });
  const live = await target.shifts.start({ startedAt: new Date('2026-12-19T11:00:00Z'), startKm: 1000 });
  await target.shifts.close(live.id, {
    endedAt: new Date('2026-12-19T19:30:45Z'),
    endKm: 1150,
    earnings: [
      { platform: 'uber', amountCents: 15000 },
      { platform: '99', amountCents: 8000 },
    ],
    fuelCostCents: 8986,
    ...snapshot,
  });
  await target.shifts.createQuick({
    date: '2026-12-18',
    durationMinutes: 300,
    kmDriven: 90,
    earnings: [{ platform: 'ifood', amountCents: 12000 }],
    fuelCostCents: 5391,
    ...snapshot,
  });
  await target.shifts.start({ startedAt: new Date('2026-12-20T12:00:00Z'), startKm: 1200 });
  await target.refuels.createUpdatingFuelPrice(
    { date: '2026-12-19', amountCents: 20000, quantityHundredths: 3180, odometerKm: 1150 },
    629,
  );
  await target.expenses.create({ date: '2026-12-19', category: 'alimentacao', amountCents: 2500, description: 'Almoço' });
  await target.expenses.create({ date: '2026-12-18', category: 'pedagio', amountCents: 830, description: null });
}

const exportText = async (target: Repositories) =>
  JSON.stringify(buildBackup(await target.backup.dump(), '2026-12-20T12:00:00-03:00'), null, 2);

describe('backup: exportar e importar (docs/09, F8)', () => {
  it('restaura os dados de forma idêntica num banco vazio', async () => {
    await fillDatabase(repos);
    const original = await exportText(repos);

    const fresh = await open();
    try {
      await fresh.repositories.backup.replaceAll(parseBackup(original));
      expect(await exportText(fresh.repositories)).toBe(original);
      // E o app lê o que foi importado como lia o original.
      expect(await fresh.repositories.shifts.listByDateRange('2026-12-18', '2026-12-20')).toEqual(
        await repos.shifts.listByDateRange('2026-12-18', '2026-12-20'),
      );
      expect(await fresh.repositories.config.get()).toEqual(await repos.config.get());
    } finally {
      fresh.connection.close();
    }
  });

  it('substitui tudo o que havia antes', async () => {
    await fillDatabase(repos);
    const backup = parseBackup(await exportText(repos));
    await repos.expenses.create({ date: '2026-12-20', category: 'outros', amountCents: 100, description: null });
    await repos.backup.replaceAll(backup);
    expect(await repos.expenses.listByDateRange('2026-12-20', '2026-12-20')).toEqual([]);
  });

  it('backup antes do onboarding: banco sem configuração', async () => {
    const text = await exportText(repos);
    expect(JSON.parse(text).configuracao).toBeNull();
    await fillDatabase(repos);
    await repos.backup.replaceAll(parseBackup(text));
    expect(await repos.config.get()).toBeNull();
  });

  it('o arquivo segue o formato de docs/06', async () => {
    await fillDatabase(repos);
    const file = JSON.parse(await exportText(repos)) as BackupFile;
    expect(Object.keys(file)).toEqual([
      'app',
      'versao_schema',
      'exportado_em',
      'configuracao',
      'turnos',
      'abastecimentos',
      'despesas',
    ]);
    expect(file.app).toBe('rodou');
    expect(file.versao_schema).toBe(BACKUP_SCHEMA_VERSION);
    expect(file.configuracao?.plataformas).toEqual(['uber', '99']);
    expect(file.turnos).toHaveLength(3);
    expect(file.turnos[1].ganhos.map(earning => earning.plataforma)).toEqual(['uber', '99']);
  });
});

describe('backup: arquivo ruim é recusado sem apagar nada (docs/09)', () => {
  const code = (fn: () => unknown) => {
    try {
      fn();
    } catch (error) {
      return error instanceof BackupError ? error.code : 'OUTRO';
    }
    return 'ACEITO';
  };

  let valid: BackupFile;
  beforeEach(async () => {
    await fillDatabase(repos);
    valid = JSON.parse(await exportText(repos));
  });

  const variant = (change: (file: Record<string, any>) => void) => {
    const copy = JSON.parse(JSON.stringify(valid));
    change(copy);
    return JSON.stringify(copy);
  };

  it('não é JSON ou não é do Rodou', () => {
    expect(code(() => parseBackup('isto não é json'))).toBe('NOT_JSON');
    expect(code(() => parseBackup('[1, 2]'))).toBe('NOT_RODOU');
    expect(code(() => parseBackup(variant(file => (file.app = 'outro'))))).toBe('NOT_RODOU');
  });

  it('versão mais nova ou antiga demais', () => {
    expect(code(() => parseBackup(variant(file => (file.versao_schema = BACKUP_SCHEMA_VERSION + 1))))).toBe(
      'NEWER_VERSION',
    );
    expect(code(() => parseBackup(variant(file => (file.versao_schema = 0))))).toBe('UNSUPPORTED_VERSION');
    expect(code(() => parseBackup(variant(file => delete file.versao_schema)))).toBe('INVALID');
  });

  it('campo faltando ou com tipo errado', () => {
    expect(code(() => parseBackup(variant(file => delete file.turnos)))).toBe('INVALID');
    expect(code(() => parseBackup(variant(file => (file.turnos[0].data = 20261219))))).toBe('INVALID');
    expect(code(() => parseBackup(variant(file => (file.despesas[0].valor_centavos = 25.5))))).toBe('INVALID');
    expect(code(() => parseBackup(variant(file => (file.configuracao.plataformas = 'uber'))))).toBe('INVALID');
    expect(code(() => parseBackup(variant(file => delete file.turnos[0].ganhos)))).toBe('INVALID');
  });

  it('plataforma desconhecida, repetida ou nenhuma na configuração', () => {
    expect(code(() => parseBackup(variant(file => (file.configuracao.plataformas = ['uber', 'taxi']))))).toBe('INVALID');
    expect(code(() => parseBackup(variant(file => (file.configuracao.plataformas = ['uber', 'uber']))))).toBe('INVALID');
    expect(code(() => parseBackup(variant(file => (file.configuracao.plataformas = []))))).toBe('INVALID');
  });

  // O CHECK do banco só confere o formato: 30 de fevereiro passaria, e o
  // registro nunca apareceria no Histórico.
  it('data ou hora que não existe', () => {
    expect(code(() => parseBackup(variant(file => (file.turnos[0].data = '2026-02-30'))))).toBe('INVALID');
    expect(code(() => parseBackup(variant(file => (file.despesas[0].data = '2026-13-01'))))).toBe('INVALID');
    expect(code(() => parseBackup(variant(file => (file.abastecimentos[0].data = 'ontem'))))).toBe('INVALID');
    expect(code(() => parseBackup(variant(file => (file.turnos[1].inicio = 'cedo'))))).toBe('INVALID');
    expect(code(() => parseBackup(variant(file => (file.turnos[1].fim = '2026-12-19T25:00:00-03:00'))))).toBe('INVALID');
    expect(code(() => parseBackup(variant(file => (file.turnos[1].fim = '2026-02-30T10:00:00-03:00'))))).toBe('INVALID');
    expect(code(() => parseBackup(variant(file => (file.exportado_em = 'hoje'))))).toBe('INVALID');
  });

  it('número grande demais, que estouraria os cálculos do dia', () => {
    expect(code(() => parseBackup(variant(file => (file.turnos[1].ganhos[0].valor_centavos = 9007199254740991))))).toBe(
      'INVALID',
    );
    expect(code(() => parseBackup(variant(file => (file.despesas[0].valor_centavos = MAX_BACKUP_NUMBER + 1))))).toBe(
      'INVALID',
    );
  });

  // turnos[1] é o ao vivo encerrado; turnos[2], o que está em andamento.
  it.each<[string, (file: Record<string, any>) => void]>([
    ['fim antes do início', file => (file.turnos[1].fim = '2026-12-19T07:00:00-03:00')],
    ['km final menor', file => (file.turnos[1].km_final = 10)],
    ['km rodados que não batem', file => (file.turnos[1].km_rodados = 999)],
    ['duração que não bate', file => (file.turnos[1].duracao_minutos = 1)],
    ['dia diferente do início', file => (file.turnos[1].data = '2026-12-18')],
    ['em andamento com duração', file => (file.turnos[2].duracao_minutos = 60)],
  ])('turno contraditório: %s', (_name, change) => {
    expect(code(() => parseBackup(variant(change)))).toBe('INVALID');
  });

  it('falha que não é do arquivo segue como veio', async () => {
    const full = new Error('database or disk is full');
    const broken: DatabaseConnection = { ...db, transaction: () => Promise.reject(full) };
    await expect(createRepositories(broken).backup.replaceAll(parseBackup(JSON.stringify(valid)))).rejects.toBe(full);
  });

  it('valor que o banco recusa: nada muda', async () => {
    const before = await exportText(repos);
    const bad = [
      variant(file => (file.despesas[0].categoria = 'cerveja')),
      variant(file => (file.turnos[0].custo_combustivel_centavos = -1)),
      variant(file => file.abastecimentos.push(file.abastecimentos[0])),
    ];
    for (const text of bad) {
      const parsed = parseBackup(text);
      await expect(repos.backup.replaceAll(parsed)).rejects.toMatchObject({ code: 'INVALID' });
      expect(await exportText(repos)).toBe(before);
    }
  });
});
