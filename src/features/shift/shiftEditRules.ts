import { shiftFuelCostCents } from '../../domain/calculations/fuelCost';
import {
  PLATFORMS,
  type Platform,
  type PlatformEarning,
  type Shift,
} from '../../services/database/models';
import type {
  UpdateClosedLiveShiftInput,
  UpdateOpenShiftInput,
  UpdateQuickShiftInput,
} from '../../services/database/shiftRepository';
import { addDays } from '../../shared/calendar';
import { atLocalTime, formatClock } from '../../shared/clockTime';
import { toLocalIsoDate, type LocalDate } from '../../shared/localDateTime';
import type { Cents } from '../../shared/money';
import { toEarnings } from './shiftRules';

// Regras da edição de turno (RG5), sem tela nem banco.

type Amounts = Partial<Record<Platform, Cents | null>>;

// As plataformas da configuração e as que já têm ganho no turno, na ordem
// de PLATFORMS. Uma plataforma tirada em Ajustes continua aparecendo nos
// turnos antigos que têm valor nela: sem o campo, salvar apagaria o ganho.
export function editablePlatforms(configPlatforms: readonly Platform[], earnings: PlatformEarning[]): Platform[] {
  const shown = new Set<Platform>([...configPlatforms, ...earnings.map(earning => earning.platform)]);
  return PLATFORMS.filter(platform => shown.has(platform));
}

export function amountsFromEarnings(earnings: PlatformEarning[]): Amounts {
  return Object.fromEntries(earnings.map(earning => [earning.platform, earning.amountCents]));
}

export function splitDuration(totalMinutes: number): { hours: number; minutes: number } {
  return { hours: Math.floor(totalMinutes / 60), minutes: totalMinutes % 60 };
}

// F2.3: ao editar o km, o custo é recalculado com o snapshot de preço e
// consumo do próprio turno, nunca com o preço atual da configuração.
export function snapshotFuelCostCents(
  shift: Pick<Shift, 'fuelPriceSnapshotCents' | 'consumptionSnapshotTenths'>,
  kmDriven: number,
): Cents {
  if (shift.fuelPriceSnapshotCents === null || shift.consumptionSnapshotTenths === null) {
    throw new Error('Turno encerrado sem snapshot de preço e consumo');
  }
  return shiftFuelCostCents(kmDriven, shift.fuelPriceSnapshotCents, shift.consumptionSnapshotTenths);
}

// --- Registro rápido (F2.2) ---

export function buildQuickUpdate(params: {
  shift: Pick<Shift, 'fuelPriceSnapshotCents' | 'consumptionSnapshotTenths'>;
  date: LocalDate;
  durationMinutes: number;
  kmDriven: number;
  platforms: readonly Platform[];
  amounts: Amounts;
}): UpdateQuickShiftInput {
  const { shift, date, durationMinutes, kmDriven, platforms, amounts } = params;
  return {
    date,
    durationMinutes,
    kmDriven,
    fuelCostCents: snapshotFuelCostCents(shift, kmDriven),
    earnings: toEarnings(platforms, amounts),
  };
}

// --- Turno ao vivo (F2.1) ---

export type LiveShiftForm = {
  startDay: LocalDate | null;
  startMinutes: number | null; // minutos desde a meia-noite
  startKm: number | null;
  endDay: LocalDate | null;
  endMinutes: number | null;
  endKm: number | null;
};

export type LiveShiftErrors = Partial<Record<'startTime' | 'startKm' | 'endTime' | 'endKm', string>>;

const instant = (day: LocalDate | null, minutes: number | null) =>
  day && minutes !== null ? atLocalTime(day, minutes) : null;

// Turno em andamento: só início e km inicial (o fim ainda não existe).
// Encerrado: as regras de F2.1, com fim depois do início e km final ≥
// inicial. Nada no futuro.
export function validateLiveShift(form: LiveShiftForm, isOpen: boolean, now: Date): LiveShiftErrors {
  const errors: LiveShiftErrors = {};
  const startedAt = instant(form.startDay, form.startMinutes);
  if (!startedAt) {
    errors.startTime = form.startDay ? 'Informe a hora de início.' : 'Escolha o dia.';
  } else if (startedAt.getTime() > now.getTime()) {
    errors.startTime = 'O início não pode ser depois de agora.';
  }
  if (form.startKm === null) {
    errors.startKm = 'Informe o km do painel.';
  }
  if (isOpen) {
    return errors;
  }

  const endedAt = instant(form.endDay, form.endMinutes);
  if (!endedAt) {
    errors.endTime = 'Informe a hora em que você parou.';
  } else if (endedAt.getTime() > now.getTime()) {
    errors.endTime = 'O fim não pode ser depois de agora.';
  } else if (startedAt && endedAt.getTime() <= startedAt.getTime()) {
    errors.endTime = `O fim precisa ser depois do início (${formatClock(startedAt)}).`;
  }
  if (form.endKm === null) {
    errors.endKm = 'Informe o km do painel.';
  } else if (form.startKm !== null && form.endKm < form.startKm) {
    errors.endKm = `O km final não pode ser menor que o inicial (${form.startKm} km).`;
  }
  return errors;
}

// Dias oferecidos para o fim: o do início e o seguinte (turno que passa da
// meia-noite), mais o fim já gravado se for outro. Nunca antes do início nem
// depois de hoje.
export function endDayOptions(startDay: LocalDate, savedEndDay: LocalDate | null, todayDate: LocalDate): LocalDate[] {
  const candidates = new Set([startDay, addDays(startDay, 1), ...(savedEndDay ? [savedEndDay] : [])]);
  return [...candidates].filter(day => day >= startDay && day <= todayDate).sort();
}

// Só chamar com o formulário já validado.
export function buildOpenUpdate(form: LiveShiftForm): UpdateOpenShiftInput {
  const startedAt = instant(form.startDay, form.startMinutes);
  if (!startedAt || form.startKm === null) {
    throw new Error('Turno em andamento incompleto');
  }
  return { startedAt, startKm: form.startKm };
}

// Só chamar com o formulário já validado.
export function buildClosedLiveUpdate(params: {
  shift: Pick<Shift, 'fuelPriceSnapshotCents' | 'consumptionSnapshotTenths'>;
  form: LiveShiftForm;
  platforms: readonly Platform[];
  amounts: Amounts;
}): UpdateClosedLiveShiftInput {
  const { shift, form, platforms, amounts } = params;
  const startedAt = instant(form.startDay, form.startMinutes);
  const endedAt = instant(form.endDay, form.endMinutes);
  if (!startedAt || !endedAt || form.startKm === null || form.endKm === null) {
    throw new Error('Turno encerrado incompleto');
  }
  return {
    startedAt,
    endedAt,
    startKm: form.startKm,
    endKm: form.endKm,
    fuelCostCents: snapshotFuelCostCents(shift, form.endKm - form.startKm),
    earnings: toEarnings(platforms, amounts),
  };
}

// Formulário preenchido com o turno gravado.
export function liveShiftFormFrom(shift: Pick<Shift, 'startedAt' | 'endedAt' | 'startKm' | 'endKm'>): LiveShiftForm {
  const split = (value: string | null) => {
    if (!value) {
      return { day: null, minutes: null };
    }
    const date = new Date(value);
    return { day: toLocalIsoDate(date), minutes: date.getHours() * 60 + date.getMinutes() };
  };
  const start = split(shift.startedAt);
  const end = split(shift.endedAt);
  return {
    startDay: start.day,
    startMinutes: start.minutes,
    startKm: shift.startKm,
    endDay: end.day,
    endMinutes: end.minutes,
    endKm: shift.endKm,
  };
}
