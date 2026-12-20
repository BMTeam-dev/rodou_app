import {
  addDays,
  addMonths,
  daysIn,
  daysInMonth,
  isInRange,
  isoWeekday,
  isValidLocalDate,
  monthOf,
  offsetMonth,
  offsetWeek,
  today,
  weekOf,
} from '../calendar';

// Fuso dos testes: America/Sao_Paulo (jest.config.js).

describe('today (RG3)', () => {
  it('é a data local, não a de UTC', () => {
    // 23h30 em Brasília = 02h30 do dia seguinte em UTC.
    expect(today(new Date('2026-12-21T02:30:00Z'))).toBe('2026-12-20');
  });
});

describe('isValidLocalDate', () => {
  it.each(['2026-12-20', '2024-02-29', '2026-01-01'])('aceita %s', date => {
    expect(isValidLocalDate(date)).toBe(true);
  });

  it.each(['2026-02-29', '2026-02-30', '2026-13-01', '2026-00-10', '20/12/2026', '2026-1-5', ''])(
    'recusa %s',
    date => {
      expect(isValidLocalDate(date)).toBe(false);
    },
  );

  it('as funções recusam data inválida em vez de devolver lixo', () => {
    expect(() => addDays('2026-02-30', 1)).toThrow('Data inválida');
    expect(() => weekOf('20/12/2026')).toThrow('Data inválida');
    expect(() => monthOf('2026-13-01')).toThrow('Data inválida');
  });
});

describe('addDays', () => {
  it.each([
    ['2026-12-20', 1, '2026-12-21'],
    ['2026-12-31', 1, '2027-01-01'],
    ['2027-01-01', -1, '2026-12-31'],
    ['2024-02-28', 1, '2024-02-29'],
    ['2026-02-28', 1, '2026-03-01'],
    ['2026-12-20', 0, '2026-12-20'],
    ['2026-12-20', 365, '2027-12-20'],
  ])('%s %+d dia(s) = %s', (date, days, expected) => {
    expect(addDays(date, days)).toBe(expected);
  });

  it('não depende do horário de verão do fuso', () => {
    // Em 2018 o horário de verão de Brasília começou em 04/11: o dia 03 teve 23 h.
    expect(addDays('2018-11-03', 1)).toBe('2018-11-04');
    expect(addDays('2018-11-04', 1)).toBe('2018-11-05');
  });
});

describe('addMonths', () => {
  it.each([
    ['2026-12-20', 1, '2027-01-20'],
    ['2026-01-31', 1, '2026-02-28'],
    ['2024-01-31', 1, '2024-02-29'],
    ['2026-03-31', -1, '2026-02-28'],
    ['2026-05-31', 1, '2026-06-30'],
    ['2026-01-15', -13, '2024-12-15'],
  ])('%s %+d mês(es) = %s', (date, months, expected) => {
    expect(addMonths(date, months)).toBe(expected);
  });
});

describe('daysInMonth', () => {
  it.each([
    [2026, 1, 31],
    [2026, 2, 28],
    [2024, 2, 29],
    [1900, 2, 28],
    [2000, 2, 29],
    [2026, 4, 30],
    [2026, 12, 31],
  ])('%i-%i tem %i dias', (year, month, days) => {
    expect(daysInMonth(year, month)).toBe(days);
  });
});

describe('semana de segunda a domingo (F6)', () => {
  it('numera segunda = 1 e domingo = 7', () => {
    expect(isoWeekday('2026-12-14')).toBe(1); // segunda
    expect(isoWeekday('2026-12-20')).toBe(7); // domingo
  });

  it.each([
    ['segunda', '2026-12-14'],
    ['quarta', '2026-12-16'],
    ['domingo', '2026-12-20'],
  ])('a partir de um(a) %s, a semana é a mesma', (_, date) => {
    expect(weekOf(date)).toEqual({ from: '2026-12-14', to: '2026-12-20' });
  });

  it('cruza a virada de mês e de ano', () => {
    expect(weekOf('2026-12-31')).toEqual({ from: '2026-12-28', to: '2027-01-03' });
    expect(weekOf('2027-01-03')).toEqual({ from: '2026-12-28', to: '2027-01-03' });
  });

  it('navega para semanas anteriores e seguintes', () => {
    const week = weekOf('2026-12-16');
    expect(offsetWeek(week, -1)).toEqual({ from: '2026-12-07', to: '2026-12-13' });
    expect(offsetWeek(week, 1)).toEqual({ from: '2026-12-21', to: '2026-12-27' });
    expect(offsetWeek(week, 0)).toEqual(week);
  });
});

describe('mês civil (F6)', () => {
  it('vai do dia 1 ao último dia', () => {
    expect(monthOf('2026-12-20')).toEqual({ from: '2026-12-01', to: '2026-12-31' });
    expect(monthOf('2026-02-10')).toEqual({ from: '2026-02-01', to: '2026-02-28' });
    expect(monthOf('2024-02-10')).toEqual({ from: '2024-02-01', to: '2024-02-29' });
  });

  it('navega para meses anteriores e seguintes, inclusive na virada de ano', () => {
    const december = monthOf('2026-12-31');
    expect(offsetMonth(december, 1)).toEqual({ from: '2027-01-01', to: '2027-01-31' });
    expect(offsetMonth(december, -10)).toEqual({ from: '2026-02-01', to: '2026-02-28' });
    expect(offsetMonth(monthOf('2026-01-31'), -1)).toEqual({ from: '2025-12-01', to: '2025-12-31' });
  });
});

describe('dias do período', () => {
  it('lista todos os dias, em ordem e inclusive nas pontas', () => {
    expect(daysIn(weekOf('2026-12-31'))).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ]);
    expect(daysIn(monthOf('2024-02-01'))).toHaveLength(29);
    expect(daysIn({ from: '2026-12-20', to: '2026-12-20' })).toEqual(['2026-12-20']);
  });

  it('período invertido não tem dias', () => {
    expect(daysIn({ from: '2026-12-21', to: '2026-12-20' })).toEqual([]);
  });

  it('isInRange inclui as pontas', () => {
    const week = weekOf('2026-12-16');
    expect(isInRange('2026-12-14', week)).toBe(true);
    expect(isInRange('2026-12-20', week)).toBe(true);
    expect(isInRange('2026-12-13', week)).toBe(false);
    expect(isInRange('2026-12-21', week)).toBe(false);
  });
});
