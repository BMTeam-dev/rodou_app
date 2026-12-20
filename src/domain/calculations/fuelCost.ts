import type { Cents } from '../../shared/money';
import { divideRounded } from './rounding';

// F2.3: custo_combustivel_turno = km_rodados × preco_combustivel / consumo_medio.
// O consumo chega em décimos (10,5 km/l = 105), como no banco, então
// km × preço / (décimos / 10) = km × preço × 10 / décimos.
export function shiftFuelCostCents(
  kmDriven: number,
  fuelPriceCents: Cents,
  consumptionTenths: number,
): Cents {
  if (kmDriven < 0) {
    throw new RangeError(`km rodados negativo: ${kmDriven}`);
  }
  if (consumptionTenths <= 0) {
    throw new RangeError(`consumo precisa ser maior que zero: ${consumptionTenths}`);
  }
  return divideRounded(kmDriven * fuelPriceCents * 10, consumptionTenths);
}
