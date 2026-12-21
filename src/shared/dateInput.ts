import { isValidLocalDate } from './calendar';
import type { LocalDate } from './localDateTime';

// Data digitada como "DD/MM/AAAA", sem seletor nativo.

// Máscara enquanto se digita: só dígitos, no máximo 8, com as barras
// ("20122026" → "20/12/2026").
export function maskDateDigits(text: string): string {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  if (digits.length > 4) {
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  }
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

// O inverso de parseDateInput: '2026-12-20' → '20/12/2026'. Preenche o
// campo ao editar um registro antigo.
export function formatDateInput(date: LocalDate): string {
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}

// 'AAAA-MM-DD', ou null se a data estiver incompleta ou não existir (31/02).
export function parseDateInput(text: string): LocalDate | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!match) {
    return null;
  }
  const date = `${match[3]}-${match[2]}-${match[1]}`;
  return isValidLocalDate(date) ? date : null;
}
