import { daysIn, type DateRange } from '../../shared/calendar';
import type { LocalDate } from '../../shared/localDateTime';
import type { Cents } from '../../shared/money';
import {
  costPerKmCents,
  profitPerHourCents,
  summarizeDay,
  type DaySummary,
  type ExpenseFigures,
  type FixedCostSettings,
  type ShiftFigures,
} from './daySummary';

export type DatedShift = ShiftFigures & { date: LocalDate };
export type DatedExpense = ExpenseFigures & { date: LocalDate };

export type DayEntry = { date: LocalDate; summary: DaySummary };

export type PeriodTotals = {
  workedDays: number;
  revenueCents: Cents;
  fuelCostCents: Cents;
  expensesCents: Cents;
  fixedCostCents: Cents;
  totalCostsCents: Cents;
  netProfitCents: Cents;
  minutes: number;
  kmDriven: number;
  profitPerHourCents: Cents | null;
  costPerKmCents: Cents | null;
};

export type PeriodSummary = {
  // Só os dias com turno ou despesa, do mais antigo ao mais recente
  days: DayEntry[];
  totals: PeriodTotals;
};

// F6: o período é a soma dos dias, cada um calculado pelas regras de F5.
// Por isso o custo fixo é somado dia a dia, e não "custo mensal × dias
// trabalhados" de uma vez: os dois só batem quando a divisão é exata, e o
// lucro do mês precisa ser igual à soma do que a lista de dias mostra.
//
// O ganho por hora e o custo por km do período são lucro total ÷ horas
// totais e custo total ÷ km totais, não a média dos valores diários: um dia
// de 1 hora não pode pesar o mesmo que um de 10.
export function summarizePeriod(
  range: DateRange,
  shifts: ReadonlyArray<DatedShift>,
  expenses: ReadonlyArray<DatedExpense>,
  settings: FixedCostSettings,
): PeriodSummary {
  const shiftsByDate = groupByDate(shifts);
  const expensesByDate = groupByDate(expenses);

  const days: DayEntry[] = [];
  for (const date of daysIn(range)) {
    const dayShifts = shiftsByDate.get(date) ?? [];
    const dayExpenses = expensesByDate.get(date) ?? [];
    if (dayShifts.length > 0 || dayExpenses.length > 0) {
      days.push({ date, summary: summarizeDay(dayShifts, dayExpenses, settings) });
    }
  }

  return { days, totals: sumDays(days) };
}

function groupByDate<T extends { date: LocalDate }>(items: ReadonlyArray<T>): Map<LocalDate, T[]> {
  const groups = new Map<LocalDate, T[]>();
  for (const item of items) {
    const group = groups.get(item.date);
    if (group) {
      group.push(item);
    } else {
      groups.set(item.date, [item]);
    }
  }
  return groups;
}

function sumDays(days: ReadonlyArray<DayEntry>): PeriodTotals {
  const totals = {
    workedDays: 0,
    revenueCents: 0,
    fuelCostCents: 0,
    expensesCents: 0,
    fixedCostCents: 0,
    totalCostsCents: 0,
    netProfitCents: 0,
    minutes: 0,
    kmDriven: 0,
  };
  for (const { summary } of days) {
    totals.workedDays += summary.hasShift ? 1 : 0;
    totals.revenueCents += summary.revenueCents;
    totals.fuelCostCents += summary.fuelCostCents;
    totals.expensesCents += summary.expensesCents;
    totals.fixedCostCents += summary.fixedCostCents;
    totals.totalCostsCents += summary.totalCostsCents;
    totals.netProfitCents += summary.netProfitCents;
    totals.minutes += summary.minutes;
    totals.kmDriven += summary.kmDriven;
  }
  return {
    ...totals,
    profitPerHourCents: profitPerHourCents(totals.netProfitCents, totals.minutes),
    costPerKmCents: costPerKmCents(totals.totalCostsCents, totals.kmDriven),
  };
}

export type GoalProgress = {
  // Fração da barra, de 0 a 1. Prejuízo fica em 0 e meta batida fica em 1.
  ratio: number;
  remainingCents: Cents; // 0 quando a meta foi atingida
  reached: boolean;
};

// F6: barra lucro_mes / meta_mensal e quanto falta.
export function goalProgress(netProfitCents: Cents, goalCents: Cents): GoalProgress {
  if (goalCents <= 0) {
    throw new RangeError(`meta precisa ser maior que zero: ${goalCents}`);
  }
  const reached = netProfitCents >= goalCents;
  return {
    ratio: Math.min(Math.max(netProfitCents / goalCents, 0), 1),
    remainingCents: reached ? 0 : goalCents - netProfitCents,
    reached,
  };
}
