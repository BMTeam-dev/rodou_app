import { toLocalIsoDate, type LocalDate } from './localDateTime';

// Dia, semana e mês do app (RG3, F6), sobre datas 'AAAA-MM-DD'.
//
// Tudo aqui é aritmética de calendário, sem hora e sem fuso: a data local
// é decidida uma vez só, ao gravar (toLocalIsoDate). As contas usam
// Date.UTC apenas como calendário, porque em UTC um dia tem sempre 24 h; com
// a hora local, uma virada de horário de verão faria "somar 1 dia" cair no
// mesmo dia ou pular um.

export type DateRange = {
  from: LocalDate; // inclusive
  to: LocalDate; // inclusive
};

const DAY_MS = 24 * 60 * 60 * 1000;
const FORMAT = /^(\d{4})-(\d{2})-(\d{2})$/;

const pad = (value: number, length = 2) => String(value).padStart(length, '0');

function toUtcMs(date: LocalDate): number {
  const match = FORMAT.exec(date);
  if (!match || !isValidLocalDate(date)) {
    throw new Error(`Data inválida: "${date}" (esperado AAAA-MM-DD)`);
  }
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function fromUtcMs(ms: number): LocalDate {
  const d = new Date(ms);
  return `${pad(d.getUTCFullYear(), 4)}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

// Recusa formato errado e datas que não existem (2026-02-30).
export function isValidLocalDate(date: string): boolean {
  const match = FORMAT.exec(date);
  if (!match) {
    return false;
  }
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

// O "hoje" do aparelho (RG3). `now` é injetável para teste.
export function today(now: Date = new Date()): LocalDate {
  return toLocalIsoDate(now);
}

export function addDays(date: LocalDate, days: number): LocalDate {
  return fromUtcMs(toUtcMs(date) + days * DAY_MS);
}

// Mantém o dia quando dá; senão, para no último dia do mês
// (31/jan + 1 mês = 28 ou 29/fev).
export function addMonths(date: LocalDate, months: number): LocalDate {
  const d = new Date(toUtcMs(date));
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1));
  const lastDay = daysInMonth(target.getUTCFullYear(), target.getUTCMonth() + 1);
  target.setUTCDate(Math.min(d.getUTCDate(), lastDay));
  return fromUtcMs(target.getTime());
}

// `month` de 1 a 12.
export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

// Segunda = 1 ... domingo = 7 (ISO 8601), já que a semana do app começa na
// segunda (F6) e o getDay() do JavaScript começa no domingo.
export function isoWeekday(date: LocalDate): number {
  return new Date(toUtcMs(date)).getUTCDay() || 7;
}

// Semana de segunda a domingo que contém `date` (F6).
export function weekOf(date: LocalDate): DateRange {
  const from = addDays(date, 1 - isoWeekday(date));
  return { from, to: addDays(from, 6) };
}

// Mês civil que contém `date` (F6).
export function monthOf(date: LocalDate): DateRange {
  const d = new Date(toUtcMs(date));
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth() + 1;
  return {
    from: `${pad(year, 4)}-${pad(month)}-01`,
    to: `${pad(year, 4)}-${pad(month)}-${pad(daysInMonth(year, month))}`,
  };
}

// Navegação do Histórico: -1 = período anterior, +1 = seguinte. ("offset" e
// não "shift": no código, shift é turno.)
export function offsetWeek(range: DateRange, weeks: number): DateRange {
  return weekOf(addDays(range.from, weeks * 7));
}

export function offsetMonth(range: DateRange, months: number): DateRange {
  return monthOf(addMonths(range.from, months));
}

// Todos os dias do período, em ordem (a lista de dias do Histórico, F6).
export function daysIn(range: DateRange): LocalDate[] {
  const start = toUtcMs(range.from);
  const end = toUtcMs(range.to);
  const days: LocalDate[] = [];
  for (let ms = start; ms <= end; ms += DAY_MS) {
    days.push(fromUtcMs(ms));
  }
  return days;
}

export function isInRange(date: LocalDate, range: DateRange): boolean {
  // 'AAAA-MM-DD' em ordem alfabética é a ordem cronológica.
  return date >= range.from && date <= range.to;
}
