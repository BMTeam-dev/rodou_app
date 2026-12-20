import { shiftFuelCostCents } from '../../domain/calculations/fuelCost';
import type { AppConfig, Platform, PlatformEarning } from '../../services/database/models';
import type { CloseShiftInput } from '../../services/database/shiftRepository';
import { formatClock } from '../../shared/clockTime';
import type { Cents } from '../../shared/money';

// Regras dos formulários de turno (F2), sem tela nem banco.

// km do odômetro: inteiro ≥ 0 (o NumberField com 0 casas já só devolve
// inteiro ou null).
export function validateStartKm(km: number | null): string | null {
  return km === null ? 'Informe o km do painel.' : null;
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
