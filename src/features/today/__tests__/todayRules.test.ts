import {
  openShiftSince,
  pendingProfitMessage,
  perHourIndicator,
  startedAtFor,
  todayIndicators,
  todayView,
} from '../todayRules';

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

  it('turno em andamento mostra a mensagem, sem descontar o custo fixo (C22)', () => {
    const messageFor = (settings: typeof fixedCost | typeof noFixedCost, isToday: boolean) => {
      const view = todayView([openShift], [], settings);
      return view.kind === 'day' ? pendingProfitMessage(view.summary, isToday) : null;
    };
    expect(messageFor(fixedCost, true)).toBe(
      'Seu custo fixo de hoje é R$ 32,69. O lucro aparece quando você encerrar o turno.',
    );
    expect(messageFor(fixedCost, false)).toBe(
      'O custo fixo do dia é R$ 32,69. O lucro aparece quando você encerrar o turno.',
    );
    expect(messageFor(noFixedCost, true)).toBe('O lucro aparece quando você encerrar o turno.');
  });

  it('dia básico', () => {
    const view = todayView([basicShift], [], noFixedCost);
    expect(view.kind === 'day' && view.summary.netProfitCents).toBe(18000);
  });
});

describe('todayIndicators', () => {
  it('os seis indicadores de F5, formatados', () => {
    const view = todayView([basicShift], [], noFixedCost);
    if (view.kind !== 'day') {
      throw new Error('esperava um dia');
    }
    expect(todayIndicators(view.summary)).toEqual([
      { label: 'Faturamento', value: 'R$ 300,00' },
      { label: 'Custos', value: 'R$ 120,00' },
      { label: 'Ganho por hora', value: 'R$ 22,50', tone: 'profit' },
      { label: 'Duração do turno', value: '8 h' },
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
    expect(byLabel['Duração do turno']).toBeNull();
    expect(byLabel.Custos).toBe('R$ 20,00');
    expect(byLabel['Km rodados']).toBe('0 km');
  });
});

describe('cor do ganho por hora (C21)', () => {
  it('vermelho no prejuízo, verde no lucro e sem cor no zero ou sem valor', () => {
    expect(perHourIndicator('Ganho por hora', -502)).toEqual({
      label: 'Ganho por hora',
      value: '-R$ 5,02',
      tone: 'loss',
    });
    expect(perHourIndicator('Ganho por hora', 2250).tone).toBe('profit');
    expect(perHourIndicator('Ganho por hora', 0).tone).toBe('neutral');
    expect(perHourIndicator('Ganho por hora', null)).toEqual({ label: 'Ganho por hora', value: null });
  });
});

describe('duração nos indicadores (C20)', () => {
  const durationOf = (shifts: Parameters<typeof todayView>[0]) => {
    const view = todayView(shifts, [], noFixedCost);
    return view.kind === 'day' ? todayIndicators(view.summary)[3] : null;
  };

  it('soma os turnos do dia e passa o rótulo para o plural', () => {
    expect(durationOf([basicShift, { ...basicShift, durationMinutes: 95 }])).toEqual({
      label: 'Duração dos turnos',
      value: '9 h 35 min',
    });
  });

  it('turno em andamento só entra depois de encerrado', () => {
    expect(durationOf([openShift])).toEqual({ label: 'Duração do turno', value: null });
    expect(durationOf([basicShift, openShift])).toEqual({ label: 'Duração do turno', value: '8 h' });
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

describe('startedAtFor (debug)', () => {
  it('recua o início, inclusive para o dia anterior', () => {
    expect(startedAtFor(new Date(2026, 11, 28, 12, 0), 150)).toEqual(new Date(2026, 11, 28, 9, 30));
    expect(startedAtFor(new Date(2026, 11, 28, 2, 0), 480)).toEqual(new Date(2026, 11, 27, 18, 0));
  });
});
