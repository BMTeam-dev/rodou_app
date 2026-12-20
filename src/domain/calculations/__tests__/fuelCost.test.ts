import { shiftFuelCostCents } from '../fuelCost';

describe('shiftFuelCostCents (F2.3)', () => {
  it('km × preço ÷ consumo', () => {
    // 200 km, R$ 6,00/l, 10 km/l = 20 l = R$ 120,00
    expect(shiftFuelCostCents(200, 600, 100)).toBe(12000);
  });

  it('consumo com casa decimal', () => {
    // 100 km a 10,5 km/l = 9,5238 l × R$ 5,89 = R$ 56,0952
    expect(shiftFuelCostCents(100, 589, 105)).toBe(5610);
  });

  it('arredonda o resultado uma vez só, meio para cima', () => {
    // 1 km × R$ 0,05 ÷ 10 km/l = 0,5 centavo
    expect(shiftFuelCostCents(1, 5, 100)).toBe(1);
    // 1 km × R$ 0,04 ÷ 10 km/l = 0,4 centavo
    expect(shiftFuelCostCents(1, 4, 100)).toBe(0);
  });

  it('GNV em km/m³', () => {
    // 150 km a 13 km/m³ e R$ 4,99/m³ = R$ 57,577
    expect(shiftFuelCostCents(150, 499, 130)).toBe(5758);
  });

  it('turno sem km não tem custo', () => {
    expect(shiftFuelCostCents(0, 600, 100)).toBe(0);
  });

  it('recusa consumo zero e km negativo', () => {
    expect(() => shiftFuelCostCents(100, 600, 0)).toThrow(RangeError);
    expect(() => shiftFuelCostCents(-1, 600, 100)).toThrow(RangeError);
  });
});
