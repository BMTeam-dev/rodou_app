import type { Cents } from '../../shared/money';
import { divideRounded } from './rounding';

// F3: preco_combustivel = valor_pago / quantidade. A quantidade chega em
// centésimos (31,80 l = 3180), como no banco, então
// valor / (centésimos / 100) = valor × 100 / centésimos.
export function refuelUnitPriceCents(amountCents: Cents, quantityHundredths: number): Cents {
  if (amountCents <= 0) {
    throw new RangeError(`valor pago precisa ser maior que zero: ${amountCents}`);
  }
  if (quantityHundredths <= 0) {
    throw new RangeError(`quantidade precisa ser maior que zero: ${quantityHundredths}`);
  }
  return divideRounded(amountCents * 100, quantityHundredths);
}
