import { initializeDatabase } from '../initializeDatabase';
import { createRepositories, type Repositories } from '../repositories';
import { openNodeSqliteConnection } from '../testing/nodeSqliteConnection';
import type { DatabaseConnection } from '../types';

let db: DatabaseConnection;
let repos: Repositories;

beforeEach(async () => {
  db = await initializeDatabase(openNodeSqliteConnection());
  repos = createRepositories(db, () => new Date('2026-12-20T15:00:00Z'));
});

afterEach(() => {
  db.close();
});

describe('abastecimento', () => {
  const refuel = { date: '2026-12-20', amountCents: 20000, quantityHundredths: 3180, odometerKm: null };

  it('cria, edita, lista e exclui', async () => {
    const created = await repos.refuels.create(refuel);
    expect(created).toMatchObject({ ...refuel, createdAt: '2026-12-20T12:00:00-03:00' });

    const updated = await repos.refuels.update(created.id, { ...refuel, odometerKm: 45210 });
    expect(updated.odometerKm).toBe(45210);
    expect(updated.createdAt).toBe(created.createdAt);

    expect(await repos.refuels.listByDateRange('2026-12-20', '2026-12-20')).toEqual([updated]);
    expect(await repos.refuels.listByDateRange('2026-12-21', '2026-12-31')).toEqual([]);

    await repos.refuels.remove(created.id);
    await expect(repos.refuels.getById(created.id)).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });

  it('create não altera a configuração', async () => {
    await repos.refuels.create(refuel);
    expect(await repos.config.get()).toBeNull();
  });

  describe('createUpdatingFuelPrice (F3)', () => {
    const config = {
      vehicleType: 'carro',
      fuelType: 'gasolina',
      averageConsumptionTenths: 100,
      fuelPriceCents: 660,
      platforms: ['uber'],
      fixedMonthlyCostCents: 0,
      plannedDaysPerMonth: 26,
      monthlyGoalCents: null,
      onboardingCompleted: true,
    } as const;

    it('grava o abastecimento e o preço novo', async () => {
      await repos.config.save({ ...config, platforms: [...config.platforms] });
      const { refuel: created, priceUpdated } = await repos.refuels.createUpdatingFuelPrice(refuel, 629);
      expect(priceUpdated).toBe(true);
      expect(await repos.refuels.getById(created.id)).toEqual(created);
      expect((await repos.config.get())?.fuelPriceCents).toBe(629);
    });

    it('um abastecimento antigo é gravado, mas não troca um preço mais recente (C24)', async () => {
      await repos.config.save({ ...config, platforms: [...config.platforms] });
      await repos.refuels.createUpdatingFuelPrice(refuel, 629);
      const old = await repos.refuels.createUpdatingFuelPrice({ ...refuel, date: '2026-09-20' }, 550);
      expect(old.priceUpdated).toBe(false);
      expect(await repos.refuels.getById(old.refuel.id)).toEqual(old.refuel);
      expect((await repos.config.get())?.fuelPriceCents).toBe(629);
    });

    it('um turno iniciado depois também tem preço mais recente (C23); no mesmo dia, vale o abastecimento', async () => {
      await repos.config.save({ ...config, platforms: [...config.platforms] });
      await repos.shifts.start({ startedAt: new Date('2026-12-20T11:00:00Z'), startKm: 1, fuelPriceCents: 640 });
      const yesterday = await repos.refuels.createUpdatingFuelPrice({ ...refuel, date: '2026-12-19' }, 550);
      expect(yesterday.priceUpdated).toBe(false);
      expect((await repos.config.get())?.fuelPriceCents).toBe(640);
      expect((await repos.refuels.createUpdatingFuelPrice(refuel, 629)).priceUpdated).toBe(true);
    });

    it('sem configuração, não grava nada', async () => {
      await expect(repos.refuels.createUpdatingFuelPrice(refuel, 629)).rejects.toMatchObject({ code: 'NOT_FOUND' });
      expect(await repos.refuels.listByDateRange('2026-01-01', '2026-12-31')).toEqual([]);
    });

    it('se o preço for recusado pelo banco, o abastecimento também não fica', async () => {
      await repos.config.save({ ...config, platforms: [...config.platforms] });
      await expect(repos.refuels.createUpdatingFuelPrice(refuel, 0)).rejects.toThrow();
      expect(await repos.refuels.listByDateRange('2026-01-01', '2026-12-31')).toEqual([]);
      expect((await repos.config.get())?.fuelPriceCents).toBe(660);
    });
  });

  it('avisa quando o registro não existe', async () => {
    await expect(repos.refuels.update('nao-existe', refuel)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    await expect(repos.refuels.remove('nao-existe')).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });
});

describe('despesa', () => {
  const expense = { date: '2026-12-20', category: 'pedagio' as const, amountCents: 1250, description: null };

  it('cria, edita, lista e exclui', async () => {
    const created = await repos.expenses.create(expense);
    expect(created).toMatchObject(expense);

    const updated = await repos.expenses.update(created.id, { ...expense, category: 'alimentacao', description: 'Almoço' });
    expect(updated).toMatchObject({ category: 'alimentacao', description: 'Almoço' });

    expect(await repos.expenses.listByDateRange('2026-12-01', '2026-12-31')).toEqual([updated]);

    await repos.expenses.remove(created.id);
    expect(await repos.expenses.listByDateRange('2026-12-01', '2026-12-31')).toEqual([]);
  });

  it('descrição só com espaços vira "não informada" e as pontas são aparadas', async () => {
    expect((await repos.expenses.create({ ...expense, description: '   ' })).description).toBeNull();
    expect((await repos.expenses.create({ ...expense, description: '  Pedágio BR  ' })).description).toBe('Pedágio BR');
  });

  it('limita a descrição a 100 caracteres, contando emoji como um', async () => {
    await expect(repos.expenses.create({ ...expense, description: 'x'.repeat(101) })).rejects.toMatchObject({
      code: 'DESCRIPTION_TOO_LONG',
    });
    const withEmoji = '🚗'.repeat(100); // 200 unidades UTF-16, 100 caracteres
    await expect(repos.expenses.create({ ...expense, description: withEmoji })).resolves.toMatchObject({
      description: withEmoji,
    });
  });
});
