import type { AppConfigInput } from '../models';
import { initializeDatabase } from '../initializeDatabase';
import { createRepositories, type Repositories } from '../repositories';
import { openNodeSqliteConnection } from '../testing/nodeSqliteConnection';
import type { DatabaseConnection } from '../types';

let db: DatabaseConnection;
let repos: Repositories;
let now: Date;

beforeEach(async () => {
  db = await initializeDatabase(openNodeSqliteConnection());
  now = new Date('2026-12-20T15:00:00Z');
  repos = createRepositories(db, () => now);
});

afterEach(() => {
  db.close();
});

const input: AppConfigInput = {
  vehicleType: 'moto',
  fuelType: 'gasolina',
  averageConsumptionTenths: 350,
  fuelPriceCents: 629,
  platforms: ['ifood', 'loggi'],
  fixedMonthlyCostCents: 0,
  plannedDaysPerMonth: null,
  monthlyGoalCents: null,
  onboardingCompleted: true,
};

it('não existe antes do onboarding', async () => {
  expect(await repos.config.get()).toBeNull();
});

it('salva e lê de volta com os tipos do app', async () => {
  const saved = await repos.config.save(input);
  expect(saved).toEqual({
    ...input,
    createdAt: '2026-12-20T12:00:00-03:00',
    updatedAt: '2026-12-20T12:00:00-03:00',
  });
  expect(await repos.config.get()).toEqual(saved);
});

it('ao salvar de novo, atualiza e mantém a data de criação', async () => {
  await repos.config.save(input);
  now = new Date('2026-12-21T15:00:00Z');
  const updated = await repos.config.save({ ...input, fuelPriceCents: 649, monthlyGoalCents: 400000 });
  expect(updated).toMatchObject({
    fuelPriceCents: 649,
    monthlyGoalCents: 400000,
    createdAt: '2026-12-20T12:00:00-03:00',
    updatedAt: '2026-12-21T12:00:00-03:00',
  });
  const [row] = await db.execute('SELECT COUNT(*) AS n FROM configuracao');
  expect(row.n).toBe(1);
});

it.each([
  ['sem plataformas', [], 'NO_PLATFORMS'],
  ['plataforma desconhecida', ['uber', 'bolt'], 'INVALID_PLATFORM'],
  ['plataforma repetida', ['uber', 'uber'], 'DUPLICATE_PLATFORM'],
])('recusa %s', async (_, platforms, code) => {
  await expect(repos.config.save({ ...input, platforms: platforms as AppConfigInput['platforms'] })).rejects.toMatchObject({
    code,
  });
});
