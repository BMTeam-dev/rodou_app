import { formatInteger, formatKm } from '../formatNumber';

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
