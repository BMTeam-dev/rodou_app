import type { Cents } from '../../shared/money';
import { divideRounded } from './rounding';

// Dias planejados quando a pessoa pula o campo no onboarding (S4, docs/10).
export const DEFAULT_PLANNED_DAYS_PER_MONTH = 26;

// Só os campos que o cálculo usa. O `Shift` e a `Expense` dos repositórios
// já têm esse formato, então a tela passa as listas direto.
export type ShiftFigures = {
  durationMinutes: number | null;
  kmDriven: number | null;
  fuelCostCents: Cents | null;
  earnings: ReadonlyArray<{ amountCents: Cents }>;
};

export type ExpenseFigures = {
  amountCents: Cents;
};

export type FixedCostSettings = {
  fixedMonthlyCostCents: Cents;
  plannedDaysPerMonth: number | null;
};

export type DaySummary = {
  hasShift: boolean;
  // Turnos que entram em `minutes`; o que está em andamento ainda não tem duração
  finishedShifts: number;
  revenueCents: Cents;
  fuelCostCents: Cents;
  expensesCents: Cents;
  fixedCostCents: Cents;
  // Custo fixo que ainda vai sair, quando o primeiro turno do dia encerrar (C22)
  pendingFixedCostCents: Cents;
  totalCostsCents: Cents;
  netProfitCents: Cents;
  minutes: number;
  kmDriven: number;
  // null = divisão por zero, que a tela mostra como "—" (RG4)
  profitPerHourCents: Cents | null;
  costPerKmCents: Cents | null;
};

// custo_fixo_dia = custo_fixo_mensal / dias_planejados_mes (F5, S4).
export function dailyFixedCostCents(settings: FixedCostSettings): Cents {
  const days = settings.plannedDaysPerMonth ?? DEFAULT_PLANNED_DAYS_PER_MONTH;
  return divideRounded(settings.fixedMonthlyCostCents, days);
}

// Só turno em andamento: ainda não há lucro para mostrar (C22).
export function isProfitPending(summary: DaySummary): boolean {
  return summary.hasShift && summary.finishedShifts === 0;
}

export function profitPerHourCents(netProfitCents: Cents, minutes: number): Cents | null {
  return minutes > 0 ? divideRounded(netProfitCents * 60, minutes) : null;
}

export function costPerKmCents(totalCostsCents: Cents, kmDriven: number): Cents | null {
  return kmDriven > 0 ? divideRounded(totalCostsCents, kmDriven) : null;
}

// F5. Recebe os turnos e as despesas de um único dia. Abastecimentos não
// entram (F3, C10): o combustível já está no custo de cada turno.
//
// Um turno em andamento ainda não tem km, duração nem ganhos, e conta como 0
// nessas somas. O custo fixo só sai quando o primeiro turno do dia encerra
// (C22): antes disso não há ganho para comparar, e o dia começaria no
// prejuízo.
export function summarizeDay(
  shifts: ReadonlyArray<ShiftFigures>,
  expenses: ReadonlyArray<ExpenseFigures>,
  settings: FixedCostSettings,
): DaySummary {
  let revenueCents = 0;
  let fuelCostCents = 0;
  let minutes = 0;
  let finishedShifts = 0;
  let kmDriven = 0;
  for (const shift of shifts) {
    for (const earning of shift.earnings) {
      revenueCents += earning.amountCents;
    }
    fuelCostCents += shift.fuelCostCents ?? 0;
    minutes += shift.durationMinutes ?? 0;
    finishedShifts += shift.durationMinutes === null ? 0 : 1;
    kmDriven += shift.kmDriven ?? 0;
  }

  let expensesCents = 0;
  for (const expense of expenses) {
    expensesCents += expense.amountCents;
  }

  const hasShift = shifts.length > 0;
  // F5: num dia sem turno o custo fixo não é descontado.
  const dayFixedCostCents = hasShift ? dailyFixedCostCents(settings) : 0;
  const fixedCostCents = finishedShifts > 0 ? dayFixedCostCents : 0;
  const totalCostsCents = fuelCostCents + expensesCents + fixedCostCents;
  const netProfitCents = revenueCents - totalCostsCents;

  return {
    hasShift,
    finishedShifts,
    revenueCents,
    fuelCostCents,
    expensesCents,
    fixedCostCents,
    pendingFixedCostCents: dayFixedCostCents - fixedCostCents,
    totalCostsCents,
    netProfitCents,
    minutes,
    kmDriven,
    profitPerHourCents: profitPerHourCents(netProfitCents, minutes),
    costPerKmCents: costPerKmCents(totalCostsCents, kmDriven),
  };
}
