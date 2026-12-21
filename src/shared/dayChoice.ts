import { addDays } from './calendar';
import { formatDayLabel } from './clockTime';
import type { LocalDate } from './localDateTime';

// Dias oferecidos em botões nos registros (turno já encerrado, abastecimento,
// despesa), de hoje para trás. O caso comum é hoje ou ontem; dias mais
// antigos vão por "Outro dia", com a data digitada.
export const RECENT_DAYS = 7;

export function recentDays(todayDate: LocalDate, count = RECENT_DAYS): LocalDate[] {
  return Array.from({ length: count }, (_, index) => addDays(todayDate, -index));
}

export function dayChipLabel(date: LocalDate, todayDate: LocalDate): string {
  if (date === todayDate) {
    return 'Hoje';
  }
  return date === addDays(todayDate, -1) ? 'Ontem' : formatDayLabel(date);
}

// Botão marcado ao abrir o DayPicker com um dia já escolhido (edição): o
// próprio dia, se estiver entre os botões, ou "Outro dia" com a data
// preenchida.
export function isRecentDay(date: LocalDate, todayDate: LocalDate): boolean {
  return recentDays(todayDate).includes(date);
}

// Registro de algo que já aconteceu: dia obrigatório e não no futuro (um
// dígito errado em "Outro dia" jogaria o registro num mês que não chegou).
export function validatePastDate(date: LocalDate | null, todayDate: LocalDate): string | null {
  if (!date) {
    return 'Escolha o dia.';
  }
  return date > todayDate ? 'O dia não pode ser depois de hoje.' : null;
}
