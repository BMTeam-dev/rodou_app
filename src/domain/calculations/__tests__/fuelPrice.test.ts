import { refuelUnitPriceCents } from '../fuelPrice';

describe('refuelUnitPriceCents (F3)', () => {
  it('valor ÷ quantidade, em centavos', () => {
    expect(refuelUnitPriceCents(20000, 3000)).toBe(667); // R$ 200 / 30 l = 6,666…
    expect(refuelUnitPriceCents(20000, 3180)).toBe(629); // R$ 200 / 31,80 l = 6,289…
    expect(refuelUnitPriceCents(15000, 2500)).toBe(600); // exato
  });

  it('arredonda meio para cima', () => {
    expect(refuelUnitPriceCents(1, 200)).toBe(1); // 0,5 centavo
    expect(refuelUnitPriceCents(1, 201)).toBe(0); // 0,497…
  });

  it('recusa valor ou quantidade zero', () => {
    expect(() => refuelUnitPriceCents(0, 3000)).toThrow(RangeError);
    expect(() => refuelUnitPriceCents(20000, 0)).toThrow(RangeError);
  });
});
