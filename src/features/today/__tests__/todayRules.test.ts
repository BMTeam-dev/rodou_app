import { openShiftSince, todayIndicators, todayView } from '../todayRules';

const noFixedCost = { fixedMonthlyCostCents: 0, plannedDaysPerMonth: null };
const fixedCost = { fixedMonthlyCostCents: 85000, plannedDaysPerMonth: 26 };

// Dia básico de docs/09: R$ 300, 200 km, R$ 6,00/l, 10 km/l, 8 h.
const basicShift = {
  durationMinutes: 480,
  kmDriven: 200,
  fuelCostCents: 12000,
  earnings: [{ amountCents: 30000 }],
};

const openShift = { durationMinutes: null, kmDriven: null, fuelCostCents: null, earnings: [] };

describe('todayView', () => {
  it('vazio só sem turno e sem despesa', () => {
    expect(todayView([], [], fixedCost)).toEqual({ kind: 'empty' });
  });

  it('dia só com despesa mostra o prejuízo, sem custo fixo (docs/09, "Sem turno")', () => {
    const view = todayView([], [{ amountCents: 2000 }], fixedCost);
    expect(view.kind).toBe('day');
    if (view.kind === 'day') {
      expect(view.summary.netProfitCents).toBe(-2000);
      expect(view.summary.fixedCostCents).toBe(0);
    }
  });

  it('turno em andamento já desconta o custo fixo (C13)', () => {
    const view = todayView([openShift], [], fixedCost);
    expect(view.kind === 'day' && view.summary.netProfitCents).toBe(-3269);
  });

  it('dia básico', () => {
    const view = todayView([basicShift], [], noFixedCost);
    expect(view.kind === 'day' && view.summary.netProfitCents).toBe(18000);
  });
});

describe('todayIndicators', () => {
  it('os cinco indicadores de F5, formatados', () => {
    const view = todayView([basicShift], [], noFixedCost);
    if (view.kind !== 'day') {
      throw new Error('esperava um dia');
    }
    expect(todayIndicators(view.summary)).toEqual([
      { label: 'Faturamento', value: 'R$ 300,00' },
      { label: 'Custos', value: 'R$ 120,00' },
      { label: 'Ganho por hora', value: 'R$ 22,50' },
      { label: 'Km rodados', value: '200 km' },
      { label: 'Custo por km', value: 'R$ 0,60' },
    ]);
  });

  it('divisão por zero vira null, que o Indicator mostra como "—" (RG4)', () => {
    const view = todayView([], [{ amountCents: 2000 }], noFixedCost);
    if (view.kind !== 'day') {
      throw new Error('esperava um dia');
    }
    const byLabel = Object.fromEntries(todayIndicators(view.summary).map(item => [item.label, item.value]));
    expect(byLabel['Ganho por hora']).toBeNull();
    expect(byLabel['Custo por km']).toBeNull();
    expect(byLabel.Custos).toBe('R$ 20,00');
    expect(byLabel['Km rodados']).toBe('0 km');
  });
});

describe('openShiftSince', () => {
  it('só a hora para turno de hoje', () => {
    expect(openShiftSince(new Date(2026, 11, 21, 8, 15), '2026-12-21')).toBe('desde 08:15');
  });

  it('com o dia para turno que começou antes', () => {
    expect(openShiftSince(new Date(2026, 11, 20, 22, 0), '2026-12-21')).toBe('desde Dom, 20/12 às 22:00');
  });
});
