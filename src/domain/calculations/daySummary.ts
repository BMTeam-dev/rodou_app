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
  revenueCents: Cents;
  fuelCostCents: Cents;
  expensesCents: Cents;
  fixedCostCents: Cents;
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
// nessas somas. Ele já faz do dia um dia de trabalho, então o custo fixo é
// descontado desde o início do turno.
export function summarizeDay(
  shifts: ReadonlyArray<ShiftFigures>,
  expenses: ReadonlyArray<ExpenseFigures>,
  settings: FixedCostSettings,
): DaySummary {
  let revenueCents = 0;
  let fuelCostCents = 0;
  let minutes = 0;
  let kmDriven = 0;
  for (const shift of shifts) {
    for (const earning of shift.earnings) {
      revenueCents += earning.amountCents;
    }
    fuelCostCents += shift.fuelCostCents ?? 0;
    minutes += shift.durationMinutes ?? 0;
    kmDriven += shift.kmDriven ?? 0;
  }

  let expensesCents = 0;
  for (const expense of expenses) {
    expensesCents += expense.amountCents;
  }

  const hasShift = shifts.length > 0;
  // F5: num dia sem turno o custo fixo não é descontado.
  const fixedCostCents = hasShift ? dailyFixedCostCents(settings) : 0;
  const totalCostsCents = fuelCostCents + expensesCents + fixedCostCents;
  const netProfitCents = revenueCents - totalCostsCents;

  return {
    hasShift,
    revenueCents,
    fuelCostCents,
    expensesCents,
    fixedCostCents,
    totalCostsCents,
    netProfitCents,
    minutes,
    kmDriven,
    profitPerHourCents: profitPerHourCents(netProfitCents, minutes),
    costPerKmCents: costPerKmCents(totalCostsCents, kmDriven),
  };
}
