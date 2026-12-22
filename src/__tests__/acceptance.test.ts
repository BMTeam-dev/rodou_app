import { goalProgress, summarizePeriod } from '../domain/calculations/periodSummary';
import { summarizeDay } from '../domain/calculations/daySummary';
import { dayDetailView } from '../features/dayDetail/dayDetailRules';
import { buildExpense } from '../features/expenses/expenseRules';
import { toConfigInput, type OnboardingDraft } from '../features/onboarding/onboardingRules';
import { buildRefuel } from '../features/refuel/refuelRules';
import { buildQuickUpdate } from '../features/shift/shiftEditRules';
import { buildCloseInput, buildQuickInput } from '../features/shift/shiftRules';
import { initializeDatabase } from '../services/database/initializeDatabase';
import type { AppConfig, Platform } from '../services/database/models';
import { createRepositories, type Repositories } from '../services/database/repositories';
import { openNodeSqliteConnection } from '../services/database/testing/nodeSqliteConnection';
import type { DatabaseConnection } from '../services/database/types';
import { monthOf, weekOf } from '../shared/calendar';
import { atLocalTime } from '../shared/clockTime';

// Critérios de aceitação de docs/09 que dependem de mais de uma camada:
// formulário → banco → cálculo, com as mesmas funções que as telas chamam.
// As regras de cada camada sozinha têm teste ao lado do próprio código.

const DAY = '2026-12-16'; // quarta-feira

const draft: OnboardingDraft = {
  vehicleType: 'carro',
  fuelType: 'gasolina',
  consumptionTenths: 100, // 10 km/l
  fuelPriceCents: 600,
  platforms: ['uber', '99'],
  fixedMonthlyCostCents: null,
  plannedDaysPerMonth: null,
  monthlyGoalCents: null,
};

let db: DatabaseConnection;
let repos: Repositories;

beforeEach(async () => {
  db = await initializeDatabase(openNodeSqliteConnection());
  repos = createRepositories(db);
  await repos.config.save(toConfigInput(draft));
});

afterEach(() => {
  db.close();
});

const getConfig = async () => (await repos.config.get()) as AppConfig;

async function addQuickShift(date: string, uberCents: number, kmDriven: number) {
  const amounts: Partial<Record<Platform, number>> = { uber: uberCents };
  return repos.shifts.createQuick(
    buildQuickInput({ date, durationMinutes: 480, kmDriven, config: await getConfig(), amounts }),
  );
}

async function addRefuel(date: string, amountCents: number, quantityHundredths: number) {
  const { input, fuelPriceCents } = buildRefuel({ date, amountCents, quantityHundredths, odometerKm: null });
  return repos.refuels.createUpdatingFuelPrice(input, fuelPriceCents);
}

const addExpense = (date: string, amountCents: number) =>
  repos.expenses.create(buildExpense({ date, amountCents, category: 'alimentacao', description: '' }));

async function day(date: string) {
  return summarizeDay(
    await repos.shifts.listByDateRange(date, date),
    await repos.expenses.listByDateRange(date, date),
    await getConfig(),
  );
}

async function period(range: { from: string; to: string }) {
  return summarizePeriod(
    range,
    await repos.shifts.listByDateRange(range.from, range.to),
    await repos.expenses.listByDateRange(range.from, range.to),
    await getConfig(),
  );
}

describe('F2. Turno', () => {
  it('o custo usa o preço e o consumo do encerramento e não muda com a configuração', async () => {
    const open = await repos.shifts.start({ startedAt: atLocalTime(DAY, 8 * 60), startKm: 1000 });
    // O preço muda com o turno em andamento: vale o do encerramento.
    await repos.config.save(toConfigInput({ ...draft, fuelPriceCents: 500 }));
    await repos.shifts.close(
      open.id,
      buildCloseInput({
        startKm: 1000,
        endKm: 1200,
        endedAt: atLocalTime(DAY, 16 * 60),
        config: await getConfig(),
        amounts: { uber: 30000 },
      }),
    );
    expect((await day(DAY)).fuelCostCents).toBe(10000);

    await repos.config.save(toConfigInput({ ...draft, fuelPriceCents: 900, consumptionTenths: 50 }));
    expect((await day(DAY)).fuelCostCents).toBe(10000);
  });

  it('um turno que cruza a meia-noite conta inteiro no dia do início', async () => {
    const open = await repos.shifts.start({ startedAt: atLocalTime(DAY, 22 * 60), startKm: 1000 });
    await repos.shifts.close(
      open.id,
      buildCloseInput({
        startKm: 1000,
        endKm: 1200,
        endedAt: atLocalTime('2026-12-17', 4 * 60),
        config: await getConfig(),
        amounts: { uber: 30000 },
      }),
    );
    expect(await day(DAY)).toMatchObject({ netProfitCents: 18000, minutes: 360 });
    expect(await day('2026-12-17')).toMatchObject({ hasShift: false, netProfitCents: 0 });
    // E o próximo turno parte do km final deste.
    expect(await repos.shifts.getLastEndKm()).toBe(1200);
  });

  it('o registro rápido salva sem horário de início e fim', async () => {
    expect(await addQuickShift(DAY, 30000, 200)).toMatchObject({ startedAt: null, endedAt: null, date: DAY });
    expect((await day(DAY)).netProfitCents).toBe(18000);
  });
});

describe('F3. Abastecimento', () => {
  it('atualiza o preço da configuração sem alterar o lucro do dia', async () => {
    await addQuickShift(DAY, 30000, 200);
    const before = await day(DAY);
    await addRefuel(DAY, 20000, 2500); // R$ 200 em 25 l = R$ 8,00/l
    expect((await getConfig()).fuelPriceCents).toBe(800);
    expect(await day(DAY)).toEqual(before);

    const detail = dayDetailView(
      await repos.shifts.listByDateRange(DAY, DAY),
      await repos.expenses.listByDateRange(DAY, DAY),
      await repos.refuels.listByDateRange(DAY, DAY),
      await getConfig(),
    );
    expect(detail.refuels).toHaveLength(1);
    expect(detail.summary?.netProfitCents).toBe(18000);
  });
});

describe('F4. Despesa', () => {
  it('reduz o lucro só do dia da sua data', async () => {
    await addQuickShift(DAY, 30000, 200);
    await addQuickShift('2026-12-17', 30000, 200);
    await addExpense(DAY, 2500);
    expect((await day(DAY)).netProfitCents).toBe(15500);
    expect((await day('2026-12-17')).netProfitCents).toBe(18000);
  });
});

describe('F6. Histórico', () => {
  it('editar ou excluir qualquer registro atualiza dia, semana, mês e meta', async () => {
    await repos.config.save(
      toConfigInput({
        ...draft,
        fixedMonthlyCostCents: 100000, // não divide exato por 26
        monthlyGoalCents: 100000,
      }),
    );
    const shift = await addQuickShift(DAY, 30000, 200);
    await addQuickShift('2026-12-17', 25000, 150);
    const expense = await addExpense(DAY, 2500);

    const totals = async () => {
      const week = await period(weekOf(DAY));
      const month = await period(monthOf(DAY));
      for (const { days, totals: sum } of [week, month]) {
        expect(sum.netProfitCents).toBe(days.reduce((acc, entry) => acc + entry.summary.netProfitCents, 0));
      }
      expect(week.totals.netProfitCents).toBe(month.totals.netProfitCents);
      return {
        day: (await day(DAY)).netProfitCents,
        month: month.totals.netProfitCents,
        remaining: goalProgress(month.totals.netProfitCents, 100000).remainingCents,
      };
    };

    // Custo fixo do dia: 100000 / 26 = 3846. Dia 17: 25000 - 9000 - 3846.
    expect(await totals()).toEqual({ day: 11654, month: 23808, remaining: 76192 });

    await repos.shifts.updateQuick(
      shift.id,
      buildQuickUpdate({
        shift,
        date: DAY,
        durationMinutes: 480,
        kmDriven: 100,
        platforms: ['uber', '99'],
        amounts: { uber: 30000 },
      }),
    );
    expect(await totals()).toEqual({ day: 17654, month: 29808, remaining: 70192 });

    await repos.expenses.update(
      expense.id,
      buildExpense({ date: DAY, amountCents: 1000, category: 'alimentacao', description: '' }),
    );
    expect(await totals()).toEqual({ day: 19154, month: 31308, remaining: 68692 });

    await repos.expenses.remove(expense.id);
    expect(await totals()).toEqual({ day: 20154, month: 32308, remaining: 67692 });

    // Sem turno, o custo fixo do dia também sai.
    await repos.shifts.remove(shift.id);
    expect(await totals()).toEqual({ day: 0, month: 12154, remaining: 87846 });
  });
});
