import { isProfitPending, type DaySummary } from '../../domain/calculations/daySummary';
import type { DayEntry, PeriodTotals } from '../../domain/calculations/periodSummary';
import { monthOf, offsetMonth, offsetWeek, weekOf, type DateRange } from '../../shared/calendar';
import { formatDayLabel } from '../../shared/clockTime';
import { formatDuration, formatKm } from '../../shared/formatNumber';
import type { LocalDate } from '../../shared/localDateTime';
import { formatCents } from '../../shared/money';
import { perHourIndicator, type IndicatorItem } from '../today/todayRules';

// Regras da tela Histórico (T9 / F6), sem tela nem banco.

export type PeriodKind = 'week' | 'month';

export function currentPeriod(kind: PeriodKind, todayDate: LocalDate): DateRange {
  return kind === 'week' ? weekOf(todayDate) : monthOf(todayDate);
}

export function offsetPeriod(kind: PeriodKind, range: DateRange, steps: number): DateRange {
  return kind === 'week' ? offsetWeek(range, steps) : offsetMonth(range, steps);
}

// Quem estava no período atual continua nele quando o dia vira (a aba fica
// montada por dias). Quem navegou para um período antigo fica onde está.
export function followToday(
  kind: PeriodKind,
  range: DateRange,
  previousToday: LocalDate,
  todayDate: LocalDate,
): DateRange {
  const wasCurrent = range.from === currentPeriod(kind, previousToday).from;
  const next = currentPeriod(kind, todayDate);
  return wasCurrent && next.from !== range.from ? next : range;
}

// O período atual é o último: não há o que ver no futuro. Para trás, sem
// limite (F6: o MVP guarda tudo).
export function canGoForward(range: DateRange, todayDate: LocalDate): boolean {
  return range.to < todayDate;
}

const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

const parts = (date: LocalDate) => {
  const [year, month, day] = date.split('-').map(Number);
  return { year, month, day };
};

const shortMonth = (month: number) => MONTHS[month - 1].slice(0, 3);

// "15 a 21 de dez", "29 de dez a 4 de jan" e, fora do ano atual, com o ano
// ("15 a 21 de dez de 2025"). Mês: "Dezembro de 2026".
export function periodLabel(kind: PeriodKind, range: DateRange, todayDate: LocalDate): string {
  const from = parts(range.from);
  const to = parts(range.to);
  if (kind === 'month') {
    const name = MONTHS[from.month - 1];
    return `${name[0].toUpperCase()}${name.slice(1)} de ${from.year}`;
  }
  const currentYear = parts(todayDate).year;
  const withYear = (year: number) => (year === currentYear ? '' : ` de ${year}`);
  if (from.year !== to.year) {
    return `${from.day} de ${shortMonth(from.month)}${withYear(from.year)} a ${to.day} de ${shortMonth(to.month)}${withYear(to.year)}`;
  }
  const start = from.month === to.month ? `${from.day}` : `${from.day} de ${shortMonth(from.month)}`;
  return `${start} a ${to.day} de ${shortMonth(to.month)}${withYear(to.year)}`;
}

// Resumo do período, na ordem de F6. null = divisão por zero (RG4).
export function periodIndicators(totals: PeriodTotals): IndicatorItem[] {
  return [
    { label: 'Faturamento', value: formatCents(totals.revenueCents) },
    { label: 'Custos', value: formatCents(totals.totalCostsCents) },
    { label: 'Horas', value: formatDuration(totals.minutes) },
    { label: 'Km rodados', value: formatKm(totals.kmDriven) },
    perHourIndicator('Ganho médio por hora', totals.profitPerHourCents),
  ];
}

export type DayRow = {
  date: LocalDate;
  label: string; // "Seg, 21/12"
  netProfitCents: number;
  detail: string; // horas, "Em andamento", "Sem turno" ou "Só abastecimento"
};

// Lista de dias (ItemDia), do mais recente para o mais antigo: o que a
// pessoa procura primeiro é a semana que está acontecendo.
//
// Um dia só com abastecimento também entra, com lucro zero: ele não muda o
// lucro (C10), mas é pelo Detalhe do dia que o abastecimento se edita e se
// exclui (C11), e sem a linha não haveria como chegar até ele.
export function dayRows(days: ReadonlyArray<DayEntry>, refuelDates: ReadonlyArray<LocalDate>): DayRow[] {
  const rows = new Map<LocalDate, DayRow>();
  for (const date of refuelDates) {
    rows.set(date, { date, label: formatDayLabel(date), netProfitCents: 0, detail: 'Só abastecimento' });
  }
  for (const { date, summary } of days) {
    rows.set(date, {
      date,
      label: formatDayLabel(date),
      netProfitCents: summary.netProfitCents,
      detail: dayDetailText(summary),
    });
  }
  // 'AAAA-MM-DD' em ordem alfabética é a ordem cronológica.
  return [...rows.values()].sort((a, b) => (a.date < b.date ? 1 : -1));
}

function dayDetailText(summary: DaySummary): string {
  if (!summary.hasShift) {
    return 'Sem turno';
  }
  return isProfitPending(summary) ? 'Em andamento' : formatDuration(summary.minutes);
}

export function emptyPeriodMessage(kind: PeriodKind): string {
  return kind === 'week' ? 'Nenhum registro nesta semana.' : 'Nenhum registro neste mês.';
}
