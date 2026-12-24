import {
  costPerKmCents,
  dailyFixedCostCents,
  DEFAULT_PLANNED_DAYS_PER_MONTH,
  isProfitPending,
  profitPerHourCents,
  summarizeDay,
  type ShiftFigures,
} from '../daySummary';

const noFixedCost = { fixedMonthlyCostCents: 0, plannedDaysPerMonth: null };

function shift(overrides: Partial<ShiftFigures> = {}): ShiftFigures {
  return {
    durationMinutes: 600,
    kmDriven: 200,
    fuelCostCents: 12000,
    earnings: [{ amountCents: 30000 }],
    ...overrides,
  };
}

describe('dailyFixedCostCents', () => {
  it('custo mensal ÷ dias planejados', () => {
    expect(dailyFixedCostCents({ fixedMonthlyCostCents: 260000, plannedDaysPerMonth: 26 })).toBe(
      10000,
    );
    expect(dailyFixedCostCents({ fixedMonthlyCostCents: 300000, plannedDaysPerMonth: 20 })).toBe(
      15000,
    );
  });

  it('sem dias planejados usa 26 (S4)', () => {
    expect(DEFAULT_PLANNED_DAYS_PER_MONTH).toBe(26);
    expect(dailyFixedCostCents({ fixedMonthlyCostCents: 260000, plannedDaysPerMonth: null })).toBe(
      10000,
    );
  });

  it('arredonda o valor diário', () => {
    // R$ 1.000 ÷ 26 = R$ 38,4615
    expect(dailyFixedCostCents({ fixedMonthlyCostCents: 100000, plannedDaysPerMonth: 26 })).toBe(
      3846,
    );
  });

  it('sem custo fixo é zero', () => {
    expect(dailyFixedCostCents(noFixedCost)).toBe(0);
  });
});

describe('profitPerHourCents e costPerKmCents', () => {
  it('dividem e arredondam', () => {
    expect(profitPerHourCents(18000, 600)).toBe(1800); // R$ 180 em 10 h
    expect(profitPerHourCents(10000, 90)).toBe(6667); // R$ 100 em 1h30
    expect(profitPerHourCents(-7000, 600)).toBe(-700);
    expect(costPerKmCents(12000, 200)).toBe(60);
    expect(costPerKmCents(10000, 3)).toBe(3333);
  });

  it('divisão por zero devolve null (RG4)', () => {
    expect(profitPerHourCents(18000, 0)).toBeNull();
    expect(costPerKmCents(12000, 0)).toBeNull();
  });
});

describe('summarizeDay (F5)', () => {
  it('monta todos os indicadores do dia', () => {
    const summary = summarizeDay([shift()], [{ amountCents: 2500 }], {
      fixedMonthlyCostCents: 260000,
      plannedDaysPerMonth: 26,
    });
    expect(summary).toEqual({
      hasShift: true,
      finishedShifts: 1,
      revenueCents: 30000,
      fuelCostCents: 12000,
      expensesCents: 2500,
      fixedCostCents: 10000,
      pendingFixedCostCents: 0,
      totalCostsCents: 24500,
      netProfitCents: 5500,
      minutes: 600,
      kmDriven: 200,
      profitPerHourCents: 550,
      costPerKmCents: 123, // 245 ÷ 200 = 122,5
    });
  });

  it('soma os ganhos de todas as plataformas', () => {
    const summary = summarizeDay(
      [shift({ earnings: [{ amountCents: 12000 }, { amountCents: 8050 }, { amountCents: 0 }] })],
      [],
      noFixedCost,
    );
    expect(summary.revenueCents).toBe(20050);
  });

  it('turno com faturamento zero é permitido e dá prejuízo', () => {
    const summary = summarizeDay([shift({ earnings: [] })], [], noFixedCost);
    expect(summary.revenueCents).toBe(0);
    expect(summary.netProfitCents).toBe(-12000);
  });

  it('turno em andamento não desconta o custo fixo até encerrar (C22)', () => {
    const open = shift({ durationMinutes: null, kmDriven: null, fuelCostCents: null, earnings: [] });
    const summary = summarizeDay([open], [], {
      fixedMonthlyCostCents: 260000,
      plannedDaysPerMonth: 26,
    });
    expect(summary.hasShift).toBe(true);
    expect(isProfitPending(summary)).toBe(true);
    expect(summary.fixedCostCents).toBe(0);
    expect(summary.pendingFixedCostCents).toBe(10000);
    expect(summary.netProfitCents).toBe(0);
    expect(summary.minutes).toBe(0);
    expect(summary.profitPerHourCents).toBeNull();
    expect(summary.costPerKmCents).toBeNull();
  });

  it('com um turno já encerrado, outro em andamento não muda o lucro (C22)', () => {
    const settings = { fixedMonthlyCostCents: 260000, plannedDaysPerMonth: 26 };
    const open = shift({ durationMinutes: null, kmDriven: null, fuelCostCents: null, earnings: [] });
    const summary = summarizeDay([shift({}), open], [], settings);
    expect(isProfitPending(summary)).toBe(false);
    expect(summary.pendingFixedCostCents).toBe(0);
    expect(summary.netProfitCents).toBe(summarizeDay([shift({})], [], settings).netProfitCents);
  });

  it('turno de registro rápido sem km não tem custo por km', () => {
    const summary = summarizeDay([shift({ kmDriven: 0, fuelCostCents: 0 })], [], noFixedCost);
    expect(summary.costPerKmCents).toBeNull();
    expect(summary.profitPerHourCents).toBe(3000);
  });

  it('dia vazio é tudo zero e sem valor nas divisões', () => {
    const summary = summarizeDay([], [], { fixedMonthlyCostCents: 260000, plannedDaysPerMonth: 26 });
    expect(summary.hasShift).toBe(false);
    expect(summary.netProfitCents).toBe(0);
    expect(summary.fixedCostCents).toBe(0);
    expect(summary.profitPerHourCents).toBeNull();
    expect(summary.costPerKmCents).toBeNull();
  });
});
