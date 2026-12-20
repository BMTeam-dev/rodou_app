import { toLocalIsoDateTime } from '../../shared/localDateTime';
import type { AppConfig, AppConfigInput, FuelType, Platform, VehicleType } from './models';
import type { DatabaseConnection, SqlRow } from './types';
import { assertConfigPlatforms } from './validation';

function toConfig(row: SqlRow): AppConfig {
  return {
    vehicleType: row.tipo_veiculo as VehicleType,
    fuelType: row.combustivel as FuelType,
    averageConsumptionTenths: row.consumo_medio_decimos as number,
    fuelPriceCents: row.preco_combustivel_centavos as number,
    platforms: JSON.parse(row.plataformas as string) as Platform[],
    fixedMonthlyCostCents: row.custo_fixo_mensal_centavos as number,
    plannedDaysPerMonth: row.dias_planejados_mes as number | null,
    monthlyGoalCents: row.meta_mensal_centavos as number | null,
    onboardingCompleted: row.onboarding_concluido === 1,
    createdAt: row.criado_em as string,
    updatedAt: row.atualizado_em as string,
  };
}

export function createConfigRepository(db: DatabaseConnection, now: () => Date = () => new Date()) {
  const get = async (): Promise<AppConfig | null> => {
    const [row] = await db.execute('SELECT * FROM configuracao WHERE id = 1');
    return row ? toConfig(row) : null;
  };

  return {
    // null = onboarding ainda não salvou nada.
    get,

    // Grava o registro inteiro (onboarding e Ajustes, F1/F8). Mantém o
    // `criado_em` original quando já existe.
    async save(input: AppConfigInput): Promise<AppConfig> {
      assertConfigPlatforms(input.platforms);
      const timestamp = toLocalIsoDateTime(now());
      await db.execute(
        `INSERT INTO configuracao (
          id, tipo_veiculo, combustivel, consumo_medio_decimos, preco_combustivel_centavos, plataformas,
          custo_fixo_mensal_centavos, dias_planejados_mes, meta_mensal_centavos, onboarding_concluido,
          criado_em, atualizado_em
        ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (id) DO UPDATE SET
          tipo_veiculo = excluded.tipo_veiculo,
          combustivel = excluded.combustivel,
          consumo_medio_decimos = excluded.consumo_medio_decimos,
          preco_combustivel_centavos = excluded.preco_combustivel_centavos,
          plataformas = excluded.plataformas,
          custo_fixo_mensal_centavos = excluded.custo_fixo_mensal_centavos,
          dias_planejados_mes = excluded.dias_planejados_mes,
          meta_mensal_centavos = excluded.meta_mensal_centavos,
          onboarding_concluido = excluded.onboarding_concluido,
          atualizado_em = excluded.atualizado_em`,
        [
          input.vehicleType,
          input.fuelType,
          input.averageConsumptionTenths,
          input.fuelPriceCents,
          JSON.stringify(input.platforms),
          input.fixedMonthlyCostCents,
          input.plannedDaysPerMonth,
          input.monthlyGoalCents,
          input.onboardingCompleted ? 1 : 0,
          timestamp,
          timestamp,
        ],
      );
      return (await get()) as AppConfig;
    },
  };
}

export type ConfigRepository = ReturnType<typeof createConfigRepository>;
