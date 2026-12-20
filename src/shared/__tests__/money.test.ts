import { formatCents, moneyTone, parseToCents } from '../money';

describe('formatCents', () => {
  it('formata no padrão brasileiro', () => {
    expect(formatCents(0)).toBe('R$ 0,00');
    expect(formatCents(5)).toBe('R$ 0,05');
    expect(formatCents(123456)).toBe('R$ 1.234,56');
    expect(formatCents(100000000)).toBe('R$ 1.000.000,00');
  });

  it('mostra prejuízo com sinal', () => {
    expect(formatCents(-2550)).toBe('-R$ 25,50');
  });
});

describe('parseToCents', () => {
  it('aceita os formatos que a pessoa digita', () => {
    expect(parseToCents('30')).toBe(3000);
    expect(parseToCents('12,5')).toBe(1250);
    expect(parseToCents('1.234,56')).toBe(123456);
    expect(parseToCents('R$ 7,90')).toBe(790);
  });

  it('recusa o que não é valor', () => {
    expect(parseToCents('')).toBeNull();
    expect(parseToCents('abc')).toBeNull();
    expect(parseToCents('1,234')).toBeNull();
    expect(parseToCents('-5')).toBeNull();
  });
});

describe('moneyTone', () => {
  it('lucro, prejuízo e zero', () => {
    expect(moneyTone(1)).toBe('profit');
    expect(moneyTone(-1)).toBe('loss');
    expect(moneyTone(0)).toBe('neutral');
  });
});
