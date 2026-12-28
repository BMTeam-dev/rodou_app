import { shiftFuelCostCents } from '../../domain/calculations/fuelCost';
import type { AppConfig, FuelType, Platform, PlatformEarning } from '../../services/database/models';
import type {
  CloseShiftInput,
  QuickShiftInput,
} from '../../services/database/shiftRepository';
import { formatClock } from '../../shared/clockTime';
import { validatePastDate } from '../../shared/dayChoice';
import type { LocalDate } from '../../shared/localDateTime';
import type { Cents } from '../../shared/money';
import type { NumberInput } from '../../shared/numberInput';

// Regras dos formulários de turno (F2), sem tela nem banco.

// km do odômetro: inteiro ≥ 0 (o NumberField com 0 casas já só devolve
// inteiro ou null).
export function validateStartKm(km: number | null): string | null {
  return km === null ? 'Informe o km do painel.' : null;
}

// Preço do combustível no dia (C23), pedido ao iniciar o turno.
export function validateFuelPrice(cents: Cents | null): string | null {
  return cents ? null : 'Informe o preço do combustível.';
}

// Flex fica genérico: a pessoa pode estar com gasolina ou etanol no tanque.
const FUEL_PRICE_QUESTION: Record<FuelType, string> = {
  gasolina: 'Quanto está a gasolina hoje?',
  etanol: 'Quanto está o etanol hoje?',
  flex: 'Quanto está o combustível hoje?',
  gnv: 'Quanto está o GNV hoje?',
};

export function fuelPriceQuestion(fuelType: FuelType): string {
  return FUEL_PRICE_QUESTION[fuelType];
}

// F2.1: km_final ≥ km_inicial, bloqueando com mensagem.
export function validateEndKm(endKm: number | null, startKm: number): string | null {
  if (endKm === null) {
    return 'Informe o km do painel.';
  }
  return endKm < startKm ? `O km final não pode ser menor que o inicial (${startKm} km).` : null;
}

// F2.1: acima disso, pedir confirmação ao encerrar ("esqueceu de encerrar?").
export const LONG_SHIFT_MINUTES = 16 * 60;

export function isLongShift(startedAt: Date, endedAt: Date): boolean {
  return endedAt.getTime() - startedAt.getTime() > LONG_SHIFT_MINUTES * 60000;
}

// Hora de fim ajustada pela pessoa: depois do início e não no futuro.
export function validateEndTime(
  startedAt: Date,
  endedAt: Date | null,
  now: Date,
): string | null {
  if (!endedAt) {
    return 'Informe a hora em que você parou.';
  }
  if (endedAt.getTime() <= startedAt.getTime()) {
    return `O fim precisa ser depois do início (${formatClock(startedAt)}).`;
  }
  return endedAt.getTime() > now.getTime() ? 'O fim não pode ser depois de agora.' : null;
}

// Campo vazio e zero significam "não trabalhei nessa plataforma": só os
// valores maiores que zero viram ganho gravado (F2.1 permite total zero).
export function toEarnings(
  platforms: readonly Platform[],
  amounts: Partial<Record<Platform, Cents | null>>,
): PlatformEarning[] {
  return platforms.flatMap(platform => {
    const amountCents = amounts[platform] ?? 0;
    return amountCents > 0 ? [{ platform, amountCents }] : [];
  });
}

// F2.3: o preço e o consumo da configuração no momento do encerramento viram
// o snapshot do turno, e o custo é calculado com eles.
export function buildCloseInput(params: {
  startKm: number;
  endKm: number;
  endedAt: Date;
  config: Pick<AppConfig, 'fuelPriceCents' | 'averageConsumptionTenths' | 'platforms'>;
  amounts: Partial<Record<Platform, Cents | null>>;
}): CloseShiftInput {
  const { startKm, endKm, endedAt, config, amounts } = params;
  return {
    endedAt,
    endKm,
    fuelPriceSnapshotCents: config.fuelPriceCents,
    consumptionSnapshotTenths: config.averageConsumptionTenths,
    fuelCostCents: shiftFuelCostCents(
      endKm - startKm,
      config.fuelPriceCents,
      config.averageConsumptionTenths,
    ),
    earnings: toEarnings(config.platforms, amounts),
  };
}

// --- Registro rápido (F2.2) ---

export type QuickShiftForm = {
  date: LocalDate | null;
  hours: NumberInput;
  minutes: NumberInput;
  kmDriven: number | null;
};

export type QuickShiftErrors = Partial<Record<'date' | 'duration' | 'kmDriven', string>>;

// Horas e minutos em branco contam como zero: "2 h" sem minutos é comum. Um
// campo inválido zera tudo, para nunca gravar só a metade que deu para ler.
export function quickDurationMinutes(form: Pick<QuickShiftForm, 'hours' | 'minutes'>): number {
  if (form.hours === 'invalid' || form.minutes === 'invalid') {
    return 0;
  }
  return (form.hours ?? 0) * 60 + (form.minutes ?? 0);
}

// F2.2: duração > 0 e km rodados ≥ 0. O dia não pode ser no futuro: o
// registro rápido é de um turno que já terminou.
export function validateQuickShift(form: QuickShiftForm, todayDate: LocalDate): QuickShiftErrors {
  const errors: QuickShiftErrors = {};
  const dateError = validatePastDate(form.date, todayDate);
  if (dateError) {
    errors.date = dateError;
  }
  if (form.hours === 'invalid' || form.minutes === 'invalid') {
    errors.duration = 'Use só números inteiros. Meia hora são 30 minutos.';
  } else if (form.minutes !== null && form.minutes > 59) {
    errors.duration = 'Os minutos vão de 0 a 59.';
  } else if (quickDurationMinutes(form) <= 0) {
    errors.duration = 'Informe quanto tempo durou o turno.';
  }
  if (form.kmDriven === null) {
    errors.kmDriven = 'Informe os km rodados (pode ser 0).';
  }
  return errors;
}

// F2.3: o preço e o consumo da configuração no momento de salvar viram o
// snapshot do turno, como no encerramento.
export function buildQuickInput(params: {
  date: LocalDate;
  durationMinutes: number;
  kmDriven: number;
  config: Pick<AppConfig, 'fuelPriceCents' | 'averageConsumptionTenths' | 'platforms'>;
  amounts: Partial<Record<Platform, Cents | null>>;
}): QuickShiftInput {
  const { date, durationMinutes, kmDriven, config, amounts } = params;
  return {
    date,
    durationMinutes,
    kmDriven,
    fuelPriceSnapshotCents: config.fuelPriceCents,
    consumptionSnapshotTenths: config.averageConsumptionTenths,
    fuelCostCents: shiftFuelCostCents(
      kmDriven,
      config.fuelPriceCents,
      config.averageConsumptionTenths,
    ),
    earnings: toEarnings(config.platforms, amounts),
  };
}
