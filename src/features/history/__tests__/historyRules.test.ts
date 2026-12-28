import { summarizePeriod } from '../../../domain/calculations/periodSummary';
import {
  canGoForward,
  currentPeriod,
  dayRows,
  followToday,
  offsetPeriod,
  periodIndicators,
  periodLabel,
} from '../historyRules';

const settings = { fixedMonthlyCostCents: 0, plannedDaysPerMonth: null };

const shift = (date: string, minutes: number, revenueCents: number) => ({
  date,
  durationMinutes: minutes,
  kmDriven: 100,
  fuelCostCents: 6000,
  earnings: [{ amountCents: revenueCents }],
});

describe('períodos', () => {
  it('semana de segunda a domingo e mês civil', () => {
    expect(currentPeriod('week', '2026-12-21')).toEqual({ from: '2026-12-21', to: '2026-12-27' });
    expect(currentPeriod('month', '2026-12-21')).toEqual({ from: '2026-12-01', to: '2026-12-31' });
  });

  it('volta e avança um período', () => {
    expect(offsetPeriod('week', currentPeriod('week', '2026-12-21'), -1)).toEqual({
      from: '2026-12-14',
      to: '2026-12-20',
    });
    expect(offsetPeriod('month', currentPeriod('month', '2026-12-21'), -1)).toEqual({
      from: '2026-11-01',
      to: '2026-11-30',
    });
  });

  it('não avança além do período atual', () => {
    expect(canGoForward(currentPeriod('week', '2026-12-21'), '2026-12-21')).toBe(false);
    expect(canGoForward({ from: '2026-12-14', to: '2026-12-20' }, '2026-12-21')).toBe(true);
    expect(canGoForward(currentPeriod('month', '2026-12-31'), '2026-12-31')).toBe(false);
  });
});

describe('periodLabel', () => {
  it('semana no mesmo mês, entre meses e entre anos', () => {
    expect(periodLabel('week', { from: '2026-12-14', to: '2026-12-20' }, '2026-12-21')).toBe('14 a 20 de dez');
    expect(periodLabel('week', { from: '2026-11-30', to: '2026-12-06' }, '2026-12-21')).toBe(
      '30 de nov a 6 de dez',
    );
    expect(periodLabel('week', { from: '2026-12-28', to: '2027-01-03' }, '2027-01-02')).toBe(
      '28 de dez de 2026 a 3 de jan',
    );
  });

  it('ano só fora do ano atual', () => {
    expect(periodLabel('week', { from: '2025-12-15', to: '2025-12-21' }, '2026-12-21')).toBe(
      '15 a 21 de dez de 2025',
    );
  });

  it('mês com o ano', () => {
    expect(periodLabel('month', { from: '2026-03-01', to: '2026-03-31' }, '2026-12-21')).toBe('Março de 2026');
  });
});

describe('periodIndicators', () => {
  it('resumo de F6 a partir do summarizePeriod', () => {
    const { totals } = summarizePeriod(
      { from: '2026-12-14', to: '2026-12-20' },
      [shift('2026-12-14', 480, 30000), shift('2026-12-15', 100, 10000)],
      [],
      settings,
    );
    expect(periodIndicators(totals)).toEqual([
      { label: 'Faturamento', value: 'R$ 400,00' },
      { label: 'Custos', value: 'R$ 120,00' },
      { label: 'Horas', value: '9 h 40 min' },
      { label: 'Km rodados', value: '200 km' },
      // R$ 280,00 em 580 min: pelo total, não pela média dos dias.
      { label: 'Ganho médio por hora', value: 'R$ 28,97', tone: 'profit' },
    ]);
  });

  it('sem horas, o ganho por hora fica sem valor (RG4)', () => {
    const { totals } = summarizePeriod({ from: '2026-12-14', to: '2026-12-20' }, [], [], settings);
    expect(periodIndicators(totals)[4].value).toBeNull();
  });
});

describe('dayRows', () => {
  it('do mais recente para o mais antigo, com horas só nos dias com turno', () => {
    const { days } = summarizePeriod(
      { from: '2026-12-14', to: '2026-12-20' },
      [shift('2026-12-14', 480, 30000)],
      [{ date: '2026-12-16', amountCents: 2000 }],
      settings,
    );
    expect(dayRows(days, [])).toEqual([
      { date: '2026-12-16', label: 'Qua, 16/12', netProfitCents: -2000, detail: 'Sem turno' },
      { date: '2026-12-14', label: 'Seg, 14/12', netProfitCents: 24000, detail: '8 h' },
    ]);
  });

  it('dia com o turno ainda aberto não aparece no prejuízo (C22)', () => {
    const open = { date: '2026-12-15', durationMinutes: null, kmDriven: null, fuelCostCents: null, earnings: [] };
    const { days, totals } = summarizePeriod({ from: '2026-12-14', to: '2026-12-20' }, [open], [], {
      fixedMonthlyCostCents: 260000,
      plannedDaysPerMonth: 26,
    });
    expect(totals.netProfitCents).toBe(0);
    expect(dayRows(days, [])).toEqual([
      { date: '2026-12-15', label: 'Ter, 15/12', netProfitCents: 0, detail: 'Em andamento' },
    ]);
  });

  it('dia só com abastecimento entra com lucro zero; com turno, vale o turno (C11)', () => {
    const { days } = summarizePeriod(
      { from: '2026-12-14', to: '2026-12-20' },
      [shift('2026-12-14', 480, 30000)],
      [],
      settings,
    );
    expect(dayRows(days, ['2026-12-14', '2026-12-17', '2026-12-17'])).toEqual([
      { date: '2026-12-17', label: 'Qui, 17/12', netProfitCents: 0, detail: 'Só abastecimento' },
      { date: '2026-12-14', label: 'Seg, 14/12', netProfitCents: 24000, detail: '8 h' },
    ]);
  });
});

describe('followToday', () => {
  const lastWeek = { from: '2026-12-14', to: '2026-12-20' };

  it('na virada, quem estava na semana ou no mês atual passa para o novo', () => {
    expect(followToday('week', lastWeek, '2026-12-20', '2026-12-21')).toEqual({ from: '2026-12-21', to: '2026-12-27' });
    const december = currentPeriod('month', '2026-12-31');
    expect(followToday('month', december, '2026-12-31', '2027-01-01').from).toBe('2027-01-01');
  });

  it('sem virada, ou num período antigo, devolve o mesmo objeto', () => {
    expect(followToday('week', lastWeek, '2026-12-19', '2026-12-20')).toBe(lastWeek);
    const older = { from: '2026-12-07', to: '2026-12-13' };
    expect(followToday('week', older, '2026-12-20', '2026-12-21')).toBe(older);
  });
});
