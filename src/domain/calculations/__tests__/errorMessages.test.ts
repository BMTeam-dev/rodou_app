import { addDays } from '../../../shared/calendar';
import { shiftFuelCostCents } from '../fuelCost';
import { refuelUnitPriceCents } from '../fuelPrice';
import { goalProgress } from '../periodSummary';
import { divideRounded } from '../rounding';

// A mensagem de um erro pode ir para o Crashlytics. Ela não pode levar valor,
// km nem data da pessoa (RG6, docs/11).
describe('mensagens de erro sem os valores', () => {
  it.each<[string, () => unknown]>([
    ['numerador', () => divideRounded(12345.5, 2)],
    ['divisor', () => divideRounded(12345, -7)],
    ['km', () => shiftFuelCostCents(-54321, 629, 100)],
    ['consumo', () => shiftFuelCostCents(100, 629, -105)],
    ['valor pago', () => refuelUnitPriceCents(-20000, 3180)],
    ['quantidade', () => refuelUnitPriceCents(20000, -3180)],
    ['meta', () => goalProgress(1000, -500000)],
    ['data', () => addDays('2026-02-30', 1)],
  ])('%s', (_name, run) => {
    let message = '';
    try {
      run();
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).not.toBe('');
    expect(message).not.toMatch(/\d/);
  });
});
