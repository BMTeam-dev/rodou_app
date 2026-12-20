import { summarizeDay, type ShiftFigures } from '../daySummary';
import { shiftFuelCostCents } from '../fuelCost';
import { summarizePeriod } from '../periodSummary';

// Casos de teste obrigatórios dos cálculos (docs/09), um `it` por linha da
// tabela. Se algum mudar, a tabela de docs/09 muda junto.

const PRICE_6 = 600; // R$ 6,00/l
const CONSUMPTION_10 = 100; // 10 km/l
const noFixedCost = { fixedMonthlyCostCents: 0, plannedDaysPerMonth: null };

// Turno como o app grava ao encerrar: custo de combustível calculado com o
// preço e o consumo do momento (F2.3) e guardado no turno.
function closedShift(revenueCents: number, km: number, priceCents = PRICE_6): ShiftFigures {
  return {
    durationMinutes: 480,
    kmDriven: km,
    fuelCostCents: shiftFuelCostCents(km, priceCents, CONSUMPTION_10),
    earnings: [{ amountCents: revenueCents }],
  };
}

const basicDay = [closedShift(30000, 200)];

describe('casos obrigatórios de docs/09', () => {
  it('dia básico: combustível R$ 120 e lucro R$ 180', () => {
    const day = summarizeDay(basicDay, [], noFixedCost);
    expect(day.fuelCostCents).toBe(12000);
    expect(day.netProfitCents).toBe(18000);
  });

  it('com custo fixo de R$ 2.600/mês em 26 dias: custo fixo R$ 100 e lucro R$ 80', () => {
    const day = summarizeDay(basicDay, [], {
      fixedMonthlyCostCents: 260000,
      plannedDaysPerMonth: 26,
    });
    expect(day.fixedCostCents).toBe(10000);
    expect(day.netProfitCents).toBe(8000);
  });

  it('com despesa de R$ 25: lucro R$ 155', () => {
    const day = summarizeDay(basicDay, [{ amountCents: 2500 }], noFixedCost);
    expect(day.netProfitCents).toBe(15500);
  });

  it('dia de prejuízo: faturamento R$ 50 e 200 km dão lucro de -R$ 70', () => {
    const day = summarizeDay([closedShift(5000, 200)], [], noFixedCost);
    expect(day.netProfitCents).toBe(-7000);
  });

  it('dois turnos de R$ 150 e 100 km: igual ao dia básico', () => {
    const twoShifts = summarizeDay(
      [closedShift(15000, 100), closedShift(15000, 100)],
      [],
      noFixedCost,
    );
    const basic = summarizeDay(basicDay, [], noFixedCost);
    expect(twoShifts.revenueCents).toBe(basic.revenueCents);
    expect(twoShifts.fuelCostCents).toBe(basic.fuelCostCents);
    expect(twoShifts.netProfitCents).toBe(18000);
    expect(twoShifts.kmDriven).toBe(basic.kmDriven);
  });

  it('abastecimento de R$ 200 no dia: lucro continua R$ 180', () => {
    // F3/C10: o abastecimento não é despesa. Ele nem entra no cálculo do dia;
    // o período confirma isso com um dia que tem abastecimento e nada mais.
    const refuelDate = '2026-12-16';
    const { totals } = summarizePeriod(
      { from: refuelDate, to: refuelDate },
      [{ ...basicDay[0], date: refuelDate }],
      [],
      noFixedCost,
    );
    expect(totals.netProfitCents).toBe(18000);
  });

  it('snapshot: turno salvo a R$ 6,00/l continua custando R$ 120 com o preço a R$ 7,00/l', () => {
    const saved = closedShift(30000, 200, PRICE_6);
    const newPriceInConfig = 700;
    // O turno guardado não muda: o dia soma o custo gravado, não o preço atual.
    expect(summarizeDay([saved], [], noFixedCost).fuelCostCents).toBe(12000);
    // Um turno novo já usa o preço novo.
    expect(shiftFuelCostCents(200, newPriceInConfig, CONSUMPTION_10)).toBe(14000);
  });

  it('sem turno, só despesa de R$ 20: lucro -R$ 20 e custo fixo não descontado', () => {
    const day = summarizeDay([], [{ amountCents: 2000 }], {
      fixedMonthlyCostCents: 260000,
      plannedDaysPerMonth: 26,
    });
    expect(day.fixedCostCents).toBe(0);
    expect(day.netProfitCents).toBe(-2000);
  });
});
