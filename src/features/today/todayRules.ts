import {
  summarizeDay,
  type DaySummary,
  type ExpenseFigures,
  type FixedCostSettings,
  type ShiftFigures,
} from '../../domain/calculations/daySummary';
import { formatClock, formatDayLabel } from '../../shared/clockTime';
import { formatDuration, formatKm } from '../../shared/formatNumber';
import { toLocalIsoDate, type LocalDate } from '../../shared/localDateTime';
import { formatCents, moneyTone, type MoneyTone } from '../../shared/money';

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

// No lugar do lucro enquanto o primeiro turno do dia não encerra (C22).
export function pendingProfitMessage(summary: DaySummary, isToday: boolean): string {
  const whenShown = 'O lucro aparece quando você encerrar o turno.';
  if (summary.pendingFixedCostCents === 0) {
    return whenShown;
  }
  const subject = isToday ? 'Seu custo fixo de hoje' : 'O custo fixo do dia';
  return `${subject} é ${formatCents(summary.pendingFixedCostCents)}. ${whenShown}`;
}

export type IndicatorItem = { label: string; value: string | null; tone?: MoneyTone };

// Ganho por hora com a cor do lucro: verde, ou vermelho no prejuízo (C21).
export function perHourIndicator(label: string, cents: number | null): IndicatorItem {
  return cents === null ? { label, value: null } : { label, value: formatCents(cents), tone: moneyTone(cents) };
}

// Os indicadores de F5, na ordem de docs/03. null = divisão por zero (RG4) ou
// nenhum turno encerrado no dia. A duração fica ao lado do ganho por hora
// porque é ela que explica o número (C20).
export function todayIndicators(summary: DaySummary): IndicatorItem[] {
  return [
    { label: 'Faturamento', value: formatCents(summary.revenueCents) },
    { label: 'Custos', value: formatCents(summary.totalCostsCents) },
    perHourIndicator('Ganho por hora', summary.profitPerHourCents),
    {
      label: summary.finishedShifts > 1 ? 'Duração dos turnos' : 'Duração do turno',
      value: summary.finishedShifts > 0 ? formatDuration(summary.minutes) : null,
    },
    { label: 'Km rodados', value: formatKm(summary.kmDriven) },
    { label: 'Custo por km', value: summary.costPerKmCents === null ? null : formatCents(summary.costPerKmCents) },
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

// Início de um turno que já dura `elapsedMinutes` (botão de debug de Hoje).
export function startedAtFor(now: Date, elapsedMinutes: number): Date {
  return new Date(now.getTime() - elapsedMinutes * 60000);
}
