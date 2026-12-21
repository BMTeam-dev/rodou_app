import { dayChipLabel, isRecentDay, recentDays, validatePastDate } from '../dayChoice';

describe('recentDays e dayChipLabel', () => {
  it('os últimos 7 dias, de hoje para trás', () => {
    expect(recentDays('2026-12-20')).toEqual([
      '2026-12-20',
      '2026-12-19',
      '2026-12-18',
      '2026-12-17',
      '2026-12-16',
      '2026-12-15',
      '2026-12-14',
    ]);
  });

  it('atravessa a virada do mês', () => {
    expect(recentDays('2027-01-02', 3)).toEqual(['2027-01-02', '2027-01-01', '2026-12-31']);
  });

  it('Hoje, Ontem e depois o dia da semana', () => {
    expect(dayChipLabel('2026-12-20', '2026-12-20')).toBe('Hoje');
    expect(dayChipLabel('2026-12-19', '2026-12-20')).toBe('Ontem');
    expect(dayChipLabel('2026-12-18', '2026-12-20')).toBe('Sex, 18/12');
  });
});

describe('validatePastDate', () => {
  it('exige o dia e não aceita dia futuro', () => {
    expect(validatePastDate(null, '2026-12-20')).toBe('Escolha o dia.');
    expect(validatePastDate('2026-12-21', '2026-12-20')).toBe('O dia não pode ser depois de hoje.');
    expect(validatePastDate('2026-12-20', '2026-12-20')).toBeNull();
    expect(validatePastDate('2025-01-01', '2026-12-20')).toBeNull();
  });
});

describe('isRecentDay', () => {
  it('só os dias que viram botão no DayPicker', () => {
    expect(isRecentDay('2026-12-20', '2026-12-20')).toBe(true);
    expect(isRecentDay('2026-12-14', '2026-12-20')).toBe(true);
    expect(isRecentDay('2026-12-13', '2026-12-20')).toBe(false);
    expect(isRecentDay('2026-12-21', '2026-12-20')).toBe(false);
  });
});
