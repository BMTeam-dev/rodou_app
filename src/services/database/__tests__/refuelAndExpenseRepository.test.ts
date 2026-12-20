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

  it('não altera a configuração (o preço é atualizado por quem orquestra o F3)', async () => {
    await repos.refuels.create(refuel);
    expect(await repos.config.get()).toBeNull();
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
