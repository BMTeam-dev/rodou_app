import { validateStartKm } from '../shiftRules';

describe('validateStartKm', () => {
  it('exige o km', () => {
    expect(validateStartKm(null)).toBe('Informe o km do painel.');
  });

  it('aceita qualquer km do painel, inclusive zero (carro novo)', () => {
    expect(validateStartKm(0)).toBeNull();
    expect(validateStartKm(123456)).toBeNull();
  });
});
