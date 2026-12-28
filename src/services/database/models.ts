import type { LocalDate, LocalDateTime } from '../../shared/localDateTime';
import type { Cents } from '../../shared/money';

export type { LocalDate, LocalDateTime };

// Tipos que o app usa no lugar das linhas cruas do banco (docs/06). Os
// valores dos enums ficam em português, iguais aos gravados no banco e no
// backup; os nomes dos campos ficam em inglês (CLAUDE.md).
//
// Decimais não monetários continuam inteiros escalados, como no banco
// (docs/tarefas/08): o custo de combustível (F2.3) divide por eles e não pode
// passar por ponto flutuante. A tela converte só para mostrar e ao ler o que
// a pessoa digitou.

export const VEHICLE_TYPES = ['carro', 'moto'] as const;
export type VehicleType = (typeof VEHICLE_TYPES)[number];

export const FUEL_TYPES = ['gasolina', 'etanol', 'gnv', 'flex'] as const;
export type FuelType = (typeof FUEL_TYPES)[number];

export const PLATFORMS = ['uber', '99', 'indrive', 'ifood', 'rappi', 'loggi', 'outros'] as const;
export type Platform = (typeof PLATFORMS)[number];

export const EXPENSE_CATEGORIES = [
  'alimentacao',
  'lavagem',
  'manutencao',
  'pedagio',
  'estacionamento',
  'outros',
] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];


export type AppConfig = {
  vehicleType: VehicleType;
  fuelType: FuelType;
  averageConsumptionTenths: number; // 10,5 km/l = 105
  fuelPriceCents: Cents;
  platforms: Platform[];
  fixedMonthlyCostCents: Cents;
  plannedDaysPerMonth: number | null; // null = não informado; o cálculo usa o padrão (C7)
  monthlyGoalCents: Cents | null;
  onboardingCompleted: boolean;
  createdAt: LocalDateTime;
  updatedAt: LocalDateTime;
};

export type AppConfigInput = Omit<AppConfig, 'createdAt' | 'updatedAt'>;

export type PlatformEarning = {
  platform: Platform;
  amountCents: Cents;
};

export type ShiftEntryType = 'ao_vivo' | 'rapido';

export type Shift = {
  id: string;
  date: LocalDate;
  entryType: ShiftEntryType;
  startedAt: LocalDateTime | null;
  endedAt: LocalDateTime | null; // null num turno ao vivo = em andamento
  durationMinutes: number | null;
  startKm: number | null;
  endKm: number | null;
  kmDriven: number | null;
  fuelPriceSnapshotCents: Cents | null;
  consumptionSnapshotTenths: number | null;
  fuelCostCents: Cents | null;
  earnings: PlatformEarning[];
  createdAt: LocalDateTime;
  updatedAt: LocalDateTime;
};

export type Refuel = {
  id: string;
  date: LocalDate;
  amountCents: Cents;
  quantityHundredths: number; // 31,80 litros = 3180
  odometerKm: number | null;
  createdAt: LocalDateTime;
};

export type RefuelInput = Omit<Refuel, 'id' | 'createdAt'>;

export type Expense = {
  id: string;
  date: LocalDate;
  category: ExpenseCategory;
  amountCents: Cents;
  description: string | null;
  createdAt: LocalDateTime;
};

// docs/06, o mesmo limite do CHECK da migração 001.
export const MAX_DESCRIPTION_LENGTH = 100;

export type ExpenseInput = Omit<Expense, 'id' | 'createdAt'>;
