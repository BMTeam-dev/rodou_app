import { formatDuration, formatInteger, formatKm, formatLiters } from '../formatNumber';

describe('formatInteger e formatKm', () => {
  it('separador de milhar com ponto', () => {
    expect(formatInteger(0)).toBe('0');
    expect(formatInteger(999)).toBe('999');
    expect(formatInteger(45210)).toBe('45.210');
    expect(formatInteger(1234567)).toBe('1.234.567');
    expect(formatInteger(-1500)).toBe('-1.500');
    expect(formatKm(1200)).toBe('1.200 km');
  });
});

describe('formatDuration', () => {
  it('horas e minutos, sem a parte que for zero', () => {
    expect(formatDuration(0)).toBe('0 min');
    expect(formatDuration(45)).toBe('45 min');
    expect(formatDuration(480)).toBe('8 h');
    expect(formatDuration(2240)).toBe('37 h 20 min');
  });
});

describe('formatLiters', () => {
  it('centésimos de litro com vírgula', () => {
    expect(formatLiters(3180)).toBe('31,80 l');
    expect(formatLiters(5)).toBe('0,05 l');
    expect(formatLiters(123456)).toBe('1.234,56 l');
  });
});
