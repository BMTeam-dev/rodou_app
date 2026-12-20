import { monthOf, weekOf } from '../../../shared/calendar';
import { summarizeDay } from '../daySummary';
import { goalProgress, summarizePeriod, type DatedShift } from '../periodSummary';

const fixedCost = { fixedMonthlyCostCents: 100000, plannedDaysPerMonth: 26 }; // R$ 38,46/dia

function shift(date: string, revenueCents: number, km: number, minutes: number): DatedShift {
  return {
    date,
    durationMinutes: minutes,
    kmDriven: km,
    fuelCostCents: km * 60, // R$ 0,60/km
    earnings: [{ amountCents: revenueCents }],
  };
}

describe('summarizePeriod (F6)', () => {
  // Semana de segunda 14/12 a domingo 20/12/2026
  const week = weekOf('2026-12-16');
  const shifts = [
    shift('2026-12-14', 30000, 200, 600),
    shift('2026-12-16', 15000, 100, 300),
    shift('2026-12-16', 10000, 50, 180),
    shift('2026-12-19', 5000, 200, 480),
  ];
  const expenses = [
    { date: '2026-12-16', amountCents: 2500 },
    { date: '2026-12-18', amountCents: 2000 }, // dia sem turno
  ];

  it('lista só os dias com registro, em ordem', () => {
    const { days } = summarizePeriod(week, shifts, expenses, fixedCost);
    expect(days.map(day => day.date)).toEqual([
      '2026-12-14',
      '2026-12-16',
      '2026-12-18',
      '2026-12-19',
    ]);
  });

  it('cada dia segue as regras de F5', () => {
    const { days } = summarizePeriod(week, shifts, expenses, fixedCost);
    const wednesday = days[1].summary;
    expect(wednesday).toEqual(
      summarizeDay(
        [shifts[1], shifts[2]],
        [{ amountCents: 2500 }],
        fixedCost,
      ),
    );
    const friday = days[2].summary;
    expect(friday.fixedCostCents).toBe(0);
    expect(friday.netProfitCents).toBe(-2000);
  });

  it('o lucro do período é a soma dos lucros diários', () => {
    const { days, totals } = summarizePeriod(week, shifts, expenses, fixedCost);
    const sum = days.reduce((total, day) => total + day.summary.netProfitCents, 0);
    expect(totals.netProfitCents).toBe(sum);
    // faturamento 60.000 − combustível 33.000 − despesas 4.500 − fixo 3 × 3.846
    expect(totals.netProfitCents).toBe(60000 - 33000 - 4500 - 3 * 3846);
  });

  it('soma faturamento, custos, horas e km', () => {
    const { totals } = summarizePeriod(week, shifts, expenses, fixedCost);
    expect(totals).toMatchObject({
      workedDays: 3,
      revenueCents: 60000,
      fuelCostCents: 33000,
      expensesCents: 4500,
      fixedCostCents: 11538,
      totalCostsCents: 49038,
      minutes: 1560,
      kmDriven: 550,
    });
  });

  it('ganho por hora do período = lucro total ÷ horas totais', () => {
    const { totals } = summarizePeriod(week, shifts, expenses, fixedCost);
    // 10.962 centavos em 26 h = 421,6
    expect(totals.profitPerHourCents).toBe(422);
    // 49.038 ÷ 550 km = 89,16
    expect(totals.costPerKmCents).toBe(89);
  });

  it('ignora registros fora do período', () => {
    const inside = summarizePeriod(week, shifts, expenses, fixedCost);
    const withOutside = summarizePeriod(
      week,
      [...shifts, shift('2026-12-21', 99900, 10, 60)],
      [...expenses, { date: '2026-12-13', amountCents: 5000 }],
      fixedCost,
    );
    expect(withOutside).toEqual(inside);
  });

  it('período sem registros', () => {
    const { days, totals } = summarizePeriod(monthOf('2026-11-05'), [], [], fixedCost);
    expect(days).toEqual([]);
    expect(totals.netProfitCents).toBe(0);
    expect(totals.workedDays).toBe(0);
    expect(totals.profitPerHourCents).toBeNull();
    expect(totals.costPerKmCents).toBeNull();
  });

  it('o mês soma os mesmos dias da semana que está dentro dele', () => {
    const { totals } = summarizePeriod(monthOf('2026-12-01'), shifts, expenses, fixedCost);
    expect(totals.workedDays).toBe(3);
  });
});

describe('goalProgress (F6)', () => {
  it('progresso e quanto falta', () => {
    expect(goalProgress(150000, 400000)).toEqual({
      ratio: 0.375,
      remainingCents: 250000,
      reached: false,
    });
  });

  it('meta batida ou ultrapassada fica cheia', () => {
    expect(goalProgress(400000, 400000)).toEqual({ ratio: 1, remainingCents: 0, reached: true });
    expect(goalProgress(450000, 400000)).toEqual({ ratio: 1, remainingCents: 0, reached: true });
  });

  it('prejuízo deixa a barra vazia e aumenta o que falta', () => {
    expect(goalProgress(-5000, 400000)).toEqual({
      ratio: 0,
      remainingCents: 405000,
      reached: false,
    });
  });

  it('recusa meta zero', () => {
    expect(() => goalProgress(1000, 0)).toThrow(RangeError);
  });
});
