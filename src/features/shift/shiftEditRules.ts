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
import { atLocalTime, clockOf, formatMinutesOfDay, parseClockTime } from '../../shared/clockTime';
import { toLocalIsoDateTime, type LocalDate, type LocalDateTime } from '../../shared/localDateTime';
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

type SavedTimes = Pick<Shift, 'startedAt' | 'endedAt'>;

const dayOf = (dateTime: LocalDateTime): LocalDate => dateTime.slice(0, 10);
const minutesOf = (dateTime: LocalDateTime) => parseClockTime(clockOf(dateTime));

const isUnchanged = (day: LocalDate | null, minutes: number | null, saved: LocalDateTime | null | undefined) =>
  !!saved && day === dayOf(saved) && minutes === minutesOf(saved);

// O horário do formulário, pronto para gravar. O campo só tem hora e minuto:
// - se a pessoa não mexeu, vale o que está gravado, com os segundos (senão
//   corrigir um ganho mudaria a duração);
// - se o turno é de outro fuso, a hora digitada é a de lá (RG3: o dia é o da
//   data local do início).
function resolveTime(
  day: LocalDate | null,
  minutes: number | null,
  saved: LocalDateTime | null | undefined,
): Date | LocalDateTime | null {
  if (!day || minutes === null) {
    return null;
  }
  if (saved && isUnchanged(day, minutes, saved)) {
    return saved;
  }
  const local = atLocalTime(day, minutes);
  const sameZone = !saved || toLocalIsoDateTime(new Date(saved)) === saved;
  return sameZone ? local : `${day}T${formatMinutesOfDay(minutes)}:00${saved.slice(19)}`;
}

const instant = (...args: Parameters<typeof resolveTime>): Date | null => {
  const time = resolveTime(...args);
  return time === null ? null : new Date(time);
};

// Turno em andamento: só início e km inicial (o fim ainda não existe).
// Encerrado: as regras de F2.1, com fim depois do início e km final ≥
// inicial. Nada no futuro.
export function validateLiveShift(
  form: LiveShiftForm,
  isOpen: boolean,
  now: Date,
  saved?: SavedTimes,
): LiveShiftErrors {
  const errors: LiveShiftErrors = {};
  const startedAt = instant(form.startDay, form.startMinutes, saved?.startedAt);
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

  const endedAt = instant(form.endDay, form.endMinutes, saved?.endedAt);
  // Um turno gravado com menos de um minuto continua editável.
  const sameTimes =
    isUnchanged(form.startDay, form.startMinutes, saved?.startedAt) &&
    isUnchanged(form.endDay, form.endMinutes, saved?.endedAt);
  if (!endedAt) {
    errors.endTime = 'Informe a hora em que você parou.';
  } else if (endedAt.getTime() > now.getTime()) {
    errors.endTime = 'O fim não pode ser depois de agora.';
  } else if (!sameTimes && startedAt && form.startMinutes !== null && endedAt.getTime() <= startedAt.getTime()) {
    errors.endTime = `O fim precisa ser depois do início (${formatMinutesOfDay(form.startMinutes)}).`;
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
export function buildOpenUpdate(form: LiveShiftForm, saved?: SavedTimes): UpdateOpenShiftInput {
  const startedAt = resolveTime(form.startDay, form.startMinutes, saved?.startedAt);
  if (!startedAt || form.startKm === null) {
    throw new Error('Turno em andamento incompleto');
  }
  return { startedAt, startKm: form.startKm };
}

// Só chamar com o formulário já validado.
export function buildClosedLiveUpdate(params: {
  shift: Pick<Shift, 'fuelPriceSnapshotCents' | 'consumptionSnapshotTenths'> & Partial<SavedTimes>;
  form: LiveShiftForm;
  platforms: readonly Platform[];
  amounts: Amounts;
}): UpdateClosedLiveShiftInput {
  const { shift, form, platforms, amounts } = params;
  const startedAt = resolveTime(form.startDay, form.startMinutes, shift.startedAt);
  const endedAt = resolveTime(form.endDay, form.endMinutes, shift.endedAt);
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

// Formulário preenchido com o turno gravado, na hora local do registro (não
// na do fuso atual do aparelho).
export function liveShiftFormFrom(shift: Pick<Shift, 'startedAt' | 'endedAt' | 'startKm' | 'endKm'>): LiveShiftForm {
  const split = (value: LocalDateTime | null) =>
    value ? { day: dayOf(value), minutes: minutesOf(value) } : { day: null, minutes: null };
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
