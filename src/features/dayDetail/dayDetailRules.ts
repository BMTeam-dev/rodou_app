import { summarizeDay, type DaySummary, type FixedCostSettings } from '../../domain/calculations/daySummary';
import type { AppConfig, Expense, Refuel, Shift } from '../../services/database/models';
import { clockOf } from '../../shared/clockTime';
import { formatDuration, formatKm, formatFuelQuantity } from '../../shared/formatNumber';
import { formatCents } from '../../shared/money';
import { expenseCategoryLabel } from '../expenses/expenseCategories';
import { PLATFORM_LABELS } from '../onboarding/onboardingOptions';
import { fuelUnit } from '../onboarding/onboardingRules';
import { shiftEditRoute } from '../records/editRoutes';

// Regras do Detalhe do dia (T10), sem tela nem banco.

export type RecordRow = {
  key: string;
  title: string;
  subtitle: string | null;
  value: string;
  route:
    | ReturnType<typeof shiftEditRoute>
    | { name: 'Expense'; params: { expenseId: string } }
    | { name: 'Refuel'; params: { refuelId: string } };
};

export type DayDetailView = {
  // null só no dia sem nenhum registro (tudo excluído)
  summary: DaySummary | null;
  shifts: RecordRow[];
  expenses: RecordRow[];
  refuels: RecordRow[];
};

// Os números do dia são os de F5, os mesmos de Hoje e da linha do
// Histórico; abastecimentos aparecem, mas não entram no lucro (C10, C11).
export function dayDetailView(
  shifts: ReadonlyArray<Shift>,
  expenses: ReadonlyArray<Expense>,
  refuels: ReadonlyArray<Refuel>,
  settings: FixedCostSettings & Pick<AppConfig, 'fuelType'>,
): DayDetailView {
  const empty = shifts.length === 0 && expenses.length === 0 && refuels.length === 0;
  const unit = fuelUnit(settings.fuelType);
  return {
    summary: empty ? null : summarizeDay(shifts, expenses, settings),
    shifts: shifts.map(shiftRow),
    expenses: expenses.map(expenseRow),
    refuels: refuels.map(refuel => refuelRow(refuel, unit)),
  };
}

function platformsTitle(shift: Shift): string {
  const names = shift.earnings.filter(e => e.amountCents > 0).map(e => PLATFORM_LABELS[e.platform]);
  return names.length > 0 ? names.join(', ') : 'Turno sem ganhos';
}

// "08:00 a 16:30 · 8 h 30 min · 120 km"; o registro rápido não tem horário.
export function shiftRow(shift: Shift): RecordRow {
  const revenue = shift.earnings.reduce((sum, e) => sum + e.amountCents, 0);
  const route = shiftEditRoute(shift);
  if (shift.entryType === 'ao_vivo' && shift.endedAt === null) {
    const since = shift.startedAt ? `Desde ${clockOf(shift.startedAt)}` : null;
    return { key: shift.id, title: 'Turno em andamento', subtitle: since, value: '—', route };
  }
  const parts: string[] = [];
  if (shift.entryType === 'rapido') {
    parts.push('Registro rápido');
  } else if (shift.startedAt && shift.endedAt) {
    parts.push(`${clockOf(shift.startedAt)} a ${clockOf(shift.endedAt)}`);
  }
  if (shift.durationMinutes !== null) {
    parts.push(formatDuration(shift.durationMinutes));
  }
  if (shift.kmDriven !== null) {
    parts.push(formatKm(shift.kmDriven));
  }
  return { key: shift.id, title: platformsTitle(shift), subtitle: parts.join(' · '), value: formatCents(revenue), route };
}

export function expenseRow(expense: Expense): RecordRow {
  return {
    key: expense.id,
    title: expenseCategoryLabel(expense.category),
    subtitle: expense.description,
    value: formatCents(expense.amountCents),
    route: { name: 'Expense', params: { expenseId: expense.id } },
  };
}

export function refuelRow(refuel: Refuel, unit: 'l' | 'm³'): RecordRow {
  return {
    key: refuel.id,
    title: 'Abastecimento',
    subtitle: formatFuelQuantity(refuel.quantityHundredths, unit),
    value: formatCents(refuel.amountCents),
    route: { name: 'Refuel', params: { refuelId: refuel.id } },
  };
}
