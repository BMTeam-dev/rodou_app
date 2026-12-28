import { initializeDatabase } from '../initializeDatabase';
import { createRepositories, type Repositories } from '../repositories';
import { openNodeSqliteConnection } from '../testing/nodeSqliteConnection';
import type { DatabaseConnection } from '../types';

// Fuso dos testes: America/Sao_Paulo (jest.config.js).
const NOW = new Date('2026-12-20T15:00:00Z');

let db: DatabaseConnection;
let repos: Repositories;

beforeEach(async () => {
  db = await initializeDatabase(openNodeSqliteConnection());
  repos = createRepositories(db, () => NOW);
});

afterEach(() => {
  db.close();
});

const snapshot = { fuelPriceSnapshotCents: 629, consumptionSnapshotTenths: 105 };

const closeInput = (overrides = {}) => ({
  endedAt: new Date('2026-12-20T19:30:45Z'),
  endKm: 1150,
  earnings: [
    { platform: 'uber' as const, amountCents: 15000 },
    { platform: '99' as const, amountCents: 8000 },
  ],
  fuelCostCents: 8986,
  ...snapshot,
  ...overrides,
});

const quickInput = (overrides = {}) => ({
  date: '2026-12-19',
  durationMinutes: 300,
  kmDriven: 90,
  earnings: [{ platform: 'ifood' as const, amountCents: 12000 }],
  fuelCostCents: 5391,
  ...snapshot,
  ...overrides,
});

const startShift = () => repos.shifts.start({ startedAt: new Date('2026-12-20T11:00:00Z'), startKm: 1000 });

describe('turno ao vivo', () => {
  it('inicia com data e hora locais', async () => {
    const shift = await startShift();
    expect(shift).toMatchObject({
      date: '2026-12-20',
      entryType: 'ao_vivo',
      startedAt: '2026-12-20T08:00:00-03:00',
      endedAt: null,
      startKm: 1000,
      earnings: [],
      createdAt: '2026-12-20T12:00:00-03:00',
    });
    expect(await repos.shifts.getOpen()).toEqual(shift);
  });

  it('o dia é o do início, mesmo cruzando a meia-noite (RG3)', async () => {
    // 23h50 em Brasília = 02h50 UTC do dia seguinte.
    const shift = await repos.shifts.start({ startedAt: new Date('2026-12-21T02:50:00Z'), startKm: 0 });
    expect(shift.date).toBe('2026-12-20');
  });

  describe('preço do dia ao iniciar (C23)', () => {
    const startWithPrice = (fuelPriceCents: number) =>
      repos.shifts.start({ startedAt: new Date('2026-12-20T11:00:00Z'), startKm: 1000, fuelPriceCents });
    const saveConfig = () =>
      repos.config.save({
        vehicleType: 'carro',
        fuelType: 'gasolina',
        averageConsumptionTenths: 105,
        fuelPriceCents: 629,
        platforms: ['uber'],
        fixedMonthlyCostCents: 0,
        plannedDaysPerMonth: 22,
        monthlyGoalCents: null,
        onboardingCompleted: true,
      });

    it('atualiza só o preço da configuração', async () => {
      const before = await saveConfig();
      await startWithPrice(645);
      expect(await repos.config.get()).toEqual({ ...before, fuelPriceCents: 645 });
    });

    it('não muda o preço se o turno não pôde começar', async () => {
      await saveConfig();
      await startShift();
      await expect(startWithPrice(645)).rejects.toMatchObject({ code: 'SHIFT_ALREADY_OPEN' });
      expect((await repos.config.get())?.fuelPriceCents).toBe(629);
    });

    it('não cria o turno se não há configuração para atualizar', async () => {
      await expect(startWithPrice(645)).rejects.toMatchObject({ code: 'NOT_FOUND' });
      expect(await repos.shifts.getOpen()).toBeNull();
    });
  });

  it('recusa um segundo turno em andamento', async () => {
    await startShift();
    await expect(startShift()).rejects.toMatchObject({ code: 'SHIFT_ALREADY_OPEN' });
  });

  it('encerra calculando km rodados e duração, e grava os ganhos', async () => {
    const { id } = await startShift();
    const shift = await repos.shifts.close(id, closeInput());
    expect(shift).toMatchObject({
      endedAt: '2026-12-20T16:30:45-03:00',
      endKm: 1150,
      kmDriven: 150,
      durationMinutes: 510, // 8h30min45s: os segundos são descartados
      fuelPriceSnapshotCents: 629,
      consumptionSnapshotTenths: 105,
      fuelCostCents: 8986,
      earnings: [
        { platform: 'uber', amountCents: 15000 },
        { platform: '99', amountCents: 8000 },
      ],
    });
    expect(await repos.shifts.getOpen()).toBeNull();
  });

  it('permite encerrar com faturamento zero (F2.1)', async () => {
    const { id } = await startShift();
    const shift = await repos.shifts.close(id, closeInput({ earnings: [] }));
    expect(shift.earnings).toEqual([]);
  });

  it('recusa km final menor que o inicial', async () => {
    const { id } = await startShift();
    await expect(repos.shifts.close(id, closeInput({ endKm: 999 }))).rejects.toMatchObject({
      code: 'END_KM_BELOW_START',
    });
  });

  it('recusa fim antes do início', async () => {
    const { id } = await startShift();
    await expect(
      repos.shifts.close(id, closeInput({ endedAt: new Date('2026-12-20T10:00:00Z') })),
    ).rejects.toMatchObject({ code: 'END_BEFORE_START' });
  });

  it('recusa plataforma repetida ou desconhecida sem gravar nada', async () => {
    const { id } = await startShift();
    const repeated = [
      { platform: 'uber' as const, amountCents: 1 },
      { platform: 'uber' as const, amountCents: 2 },
    ];
    await expect(repos.shifts.close(id, closeInput({ earnings: repeated }))).rejects.toMatchObject({
      code: 'DUPLICATE_PLATFORM',
    });
    await expect(
      repos.shifts.close(id, closeInput({ earnings: [{ platform: 'bolt', amountCents: 1 }] })),
    ).rejects.toMatchObject({ code: 'INVALID_PLATFORM' });
    expect((await repos.shifts.getById(id)).endedAt).toBeNull();
  });

  it('não encerra duas vezes', async () => {
    const { id } = await startShift();
    await repos.shifts.close(id, closeInput());
    await expect(repos.shifts.close(id, closeInput())).rejects.toMatchObject({ code: 'SHIFT_NOT_OPEN' });
  });

  it('desfaz o encerramento se um ganho falhar no banco', async () => {
    const { id } = await startShift();
    const negative = [{ platform: 'uber' as const, amountCents: -1 }];
    await expect(repos.shifts.close(id, closeInput({ earnings: negative }))).rejects.toThrow();
    const shift = await repos.shifts.getById(id);
    expect(shift.endedAt).toBeNull();
    expect(shift.earnings).toEqual([]);
  });

  it('sugere o km final do último turno encerrado como próximo km inicial', async () => {
    expect(await repos.shifts.getLastEndKm()).toBeNull();
    const { id } = await startShift();
    await repos.shifts.close(id, closeInput());
    expect(await repos.shifts.getLastEndKm()).toBe(1150);
  });
});

describe('edição', () => {
  it('corrige início e km de um turno em andamento', async () => {
    const { id } = await startShift();
    const shift = await repos.shifts.updateOpen(id, { startedAt: new Date('2026-12-20T10:00:00Z'), startKm: 990 });
    expect(shift).toMatchObject({ startedAt: '2026-12-20T07:00:00-03:00', startKm: 990, endedAt: null });
  });

  it('edita um turno ao vivo encerrado e mantém o snapshot (F2.3)', async () => {
    const { id } = await startShift();
    await repos.shifts.close(id, closeInput());
    const shift = await repos.shifts.updateClosedLive(id, {
      startedAt: new Date('2026-12-20T11:00:00Z'),
      endedAt: new Date('2026-12-20T13:00:00Z'),
      startKm: 1000,
      endKm: 1100,
      earnings: [{ platform: 'uber', amountCents: 9000 }],
      fuelCostCents: 5990,
    });
    expect(shift).toMatchObject({
      durationMinutes: 120,
      kmDriven: 100,
      fuelCostCents: 5990,
      fuelPriceSnapshotCents: 629,
      consumptionSnapshotTenths: 105,
      earnings: [{ platform: 'uber', amountCents: 9000 }],
    });
  });

  it('não edita o fim de um turno ainda em andamento', async () => {
    const { id } = await startShift();
    await expect(
      repos.shifts.updateClosedLive(id, {
        startedAt: new Date('2026-12-20T11:00:00Z'),
        endedAt: new Date('2026-12-20T13:00:00Z'),
        startKm: 1000,
        endKm: 1100,
        earnings: [],
        fuelCostCents: 0,
      }),
    ).rejects.toMatchObject({ code: 'SHIFT_STILL_OPEN' });
  });
});

describe('registro rápido (F2.2)', () => {
  it('cria um turno já encerrado, que não conta como em andamento', async () => {
    const shift = await repos.shifts.createQuick(quickInput());
    expect(shift).toMatchObject({
      date: '2026-12-19',
      entryType: 'rapido',
      startedAt: null,
      endedAt: null,
      durationMinutes: 300,
      kmDriven: 90,
      earnings: [{ platform: 'ifood', amountCents: 12000 }],
    });
    expect(await repos.shifts.getOpen()).toBeNull();
    await expect(startShift()).resolves.toBeDefined();
  });

  it('recusa duração zero', async () => {
    await expect(repos.shifts.createQuick(quickInput({ durationMinutes: 0 }))).rejects.toMatchObject({
      code: 'INVALID_DURATION',
    });
  });

  it('edita data, duração, km e ganhos', async () => {
    const { id } = await repos.shifts.createQuick(quickInput());
    const shift = await repos.shifts.updateQuick(id, {
      date: '2026-12-18',
      durationMinutes: 60,
      kmDriven: 20,
      earnings: [],
      fuelCostCents: 1198,
    });
    expect(shift).toMatchObject({ date: '2026-12-18', durationMinutes: 60, kmDriven: 20, earnings: [] });
  });

  it('não aceita a edição de registro rápido num turno ao vivo', async () => {
    const { id } = await startShift();
    await expect(
      repos.shifts.updateQuick(id, { date: '2026-12-20', durationMinutes: 1, kmDriven: 0, earnings: [], fuelCostCents: 0 }),
    ).rejects.toMatchObject({ code: 'SHIFT_WRONG_TYPE' });
  });
});

describe('consulta e exclusão', () => {
  it('lista por período, inclusive nas pontas, em ordem de data', async () => {
    await repos.shifts.createQuick(quickInput({ date: '2026-12-21' }));
    await repos.shifts.createQuick(quickInput({ date: '2026-12-14' }));
    await repos.shifts.createQuick(quickInput({ date: '2026-12-15' }));
    await repos.shifts.createQuick(quickInput({ date: '2026-12-13' }));
    const week = await repos.shifts.listByDateRange('2026-12-14', '2026-12-21');
    expect(week.map(s => s.date)).toEqual(['2026-12-14', '2026-12-15', '2026-12-21']);
    expect(week[0].earnings).toHaveLength(1);
  });

  it('exclui o turno com os ganhos', async () => {
    const { id } = await repos.shifts.createQuick(quickInput());
    await repos.shifts.remove(id);
    await expect(repos.shifts.getById(id)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    const [row] = await db.execute('SELECT COUNT(*) AS n FROM ganho_plataforma');
    expect(row.n).toBe(0);
  });

  it('avisa quando o turno não existe', async () => {
    await expect(repos.shifts.remove('nao-existe')).rejects.toMatchObject({ code: 'NOT_FOUND' });
    await expect(repos.shifts.close('nao-existe', closeInput())).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });
});

describe('horário em texto na edição', () => {
  it('é gravado como veio, e o dia é o do texto (RG3)', async () => {
    const { id } = await repos.shifts.start({ startedAt: new Date('2026-12-20T11:00:00Z'), startKm: 10 });
    const updated = await repos.shifts.updateOpen(id, { startedAt: '2026-12-20T00:30:00-02:00', startKm: 10 });
    expect(updated).toMatchObject({ date: '2026-12-20', startedAt: '2026-12-20T00:30:00-02:00' });
  });
});
