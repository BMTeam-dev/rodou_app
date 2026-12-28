import { isoWeekday } from './calendar';
import type { LocalDate, LocalDateTime } from './localDateTime';

// Hora do dia digitada e mostrada como "HH:MM" (24 h), sem seletor nativo.

const pad = (value: number) => String(value).padStart(2, '0');

// Máscara enquanto se digita: só dígitos, no máximo 4, com ":" depois dos
// dois primeiros ("1830" → "18:30", "183" → "18:3").
export function maskClockDigits(text: string): string {
  const digits = text.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
}

// Minutos desde a meia-noite, ou null se não for uma hora completa e válida.
export function parseClockTime(text: string): number | null {
  const match = /^(\d{2}):?(\d{2})$/.exec(text.trim());
  if (!match) {
    return null;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours <= 23 && minutes <= 59 ? hours * 60 + minutes : null;
}

export function formatClock(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// "HH:MM" como foi gravado, no fuso em que o registro foi feito: em viagem,
// converter para o fuso do aparelho mostraria outra hora (e outro dia, RG3).
export function clockOf(dateTime: LocalDateTime): string {
  return dateTime.slice(11, 16);
}

// "HH:MM" de minutos desde a meia-noite: preenche o TimeField na edição.
export function formatMinutesOfDay(minutesOfDay: number): string {
  return `${pad(Math.floor(minutesOfDay / 60))}:${pad(minutesOfDay % 60)}`;
}

// O instante em que o relógio local marca `minutesOfDay` no dia `date`.
export function atLocalTime(date: LocalDate, minutesOfDay: number): Date {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day, Math.floor(minutesOfDay / 60), minutesOfDay % 60);
}

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

// "Sáb, 19/12": curto o bastante para caber num chip.
export function formatDayLabel(date: LocalDate): string {
  const [, month, day] = date.split('-');
  return `${WEEKDAYS[isoWeekday(date) - 1]}, ${day}/${month}`;
}
