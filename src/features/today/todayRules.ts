import {
  summarizeDay,
  type DaySummary,
  type ExpenseFigures,
  type FixedCostSettings,
  type ShiftFigures,
} from '../../domain/calculations/daySummary';
import { formatClock, formatDayLabel } from '../../shared/clockTime';
import { formatKm } from '../../shared/formatNumber';
import { toLocalIsoDate, type LocalDate } from '../../shared/localDateTime';
import { formatCents } from '../../shared/money';

// Regras da tela Hoje (T3 / F5), sem tela nem banco.

export type TodayView = { kind: 'empty' } | { kind: 'day'; summary: DaySummary };

// Estado vazio só sem turno E sem despesa: um dia só com despesa já tem
// prejuízo (caso "Sem turno" de docs/09), e o estado vazio o esconderia.
export function todayView(
  shifts: ReadonlyArray<ShiftFigures>,
  expenses: ReadonlyArray<ExpenseFigures>,
  settings: FixedCostSettings,
): TodayView {
  if (shifts.length === 0 && expenses.length === 0) {
    return { kind: 'empty' };
  }
  return { kind: 'day', summary: summarizeDay(shifts, expenses, settings) };
}

export type IndicatorItem = { label: string; value: string | null };

// Os indicadores de F5, na ordem de docs/03. null = divisão por zero (RG4).
export function todayIndicators(summary: DaySummary): IndicatorItem[] {
  const money = (cents: number | null) => (cents === null ? null : formatCents(cents));
  return [
    { label: 'Faturamento', value: formatCents(summary.revenueCents) },
    { label: 'Custos', value: formatCents(summary.totalCostsCents) },
    { label: 'Ganho por hora', value: money(summary.profitPerHourCents) },
    { label: 'Km rodados', value: formatKm(summary.kmDriven) },
    { label: 'Custo por km', value: money(summary.costPerKmCents) },
  ];
}

// "desde 08:15" para um turno de hoje; com o dia ("desde Seg, 21/12 às
// 22:00") para um turno que começou antes e passou da meia-noite.
export function openShiftSince(startedAt: Date, todayDate: LocalDate): string {
  const startDay = toLocalIsoDate(startedAt);
  return startDay === todayDate
    ? `desde ${formatClock(startedAt)}`
    : `desde ${formatDayLabel(startDay)} às ${formatClock(startedAt)}`;
}
