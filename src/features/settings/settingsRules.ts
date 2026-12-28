import { DEFAULT_PLANNED_DAYS_PER_MONTH } from '../../domain/calculations/daySummary';
import type { AppConfig } from '../../services/database/models';
import { formatCents, type Cents } from '../../shared/money';
import { formatConsumption } from '../howWeCalculate/howWeCalculateContent';
import { FUEL_OPTIONS, PLATFORM_LABELS, VEHICLE_OPTIONS } from '../onboarding/onboardingOptions';
import {
  fuelUnit,
  validateStep,
  type OnboardingDraft,
  type OnboardingStep,
  type StepErrors,
} from '../onboarding/onboardingRules';

// Regras de Ajustes (T11 / F8), sem tela nem banco. As validações são as
// do onboarding (F1): o que vale para salvar a primeira vez vale para mudar.

export const SETTINGS_SECTIONS = ['vehicle', 'platforms', 'costs'] as const;
export type SettingsSection = (typeof SETTINGS_SECTIONS)[number];

// Cada seção edita os campos de alguns passos do onboarding.
export const SECTION_STEPS: Record<SettingsSection, ReadonlyArray<OnboardingStep>> = {
  vehicle: ['vehicle', 'fuel', 'price'],
  platforms: ['platforms'],
  costs: ['fixedCost', 'goal'],
};

export const SECTION_TITLES: Record<SettingsSection, string> = {
  vehicle: 'Veículo e combustível',
  platforms: 'Plataformas',
  costs: 'Custo fixo e meta',
};

// Custo fixo zero aparece em branco, como ficou ao pular no onboarding.
export function draftFromConfig(config: AppConfig): OnboardingDraft {
  return {
    vehicleType: config.vehicleType,
    fuelType: config.fuelType,
    consumptionTenths: config.averageConsumptionTenths,
    fuelPriceCents: config.fuelPriceCents,
    platforms: config.platforms,
    fixedMonthlyCostCents: config.fixedMonthlyCostCents > 0 ? config.fixedMonthlyCostCents : null,
    plannedDaysPerMonth: config.plannedDaysPerMonth,
    monthlyGoalCents: config.monthlyGoalCents,
  };
}

export function validateSection(section: SettingsSection, draft: OnboardingDraft): StepErrors {
  return Object.assign({}, ...SECTION_STEPS[section].map(step => validateStep(step, draft)));
}

// docs/07: `meta_definida` quando a pessoa passa a ter uma meta ou muda o
// valor dela; tirar a meta não é "definir".
export function goalWasSet(before: Cents | null, after: Cents | null): boolean {
  return after !== null && after !== before;
}

const label = <T extends string>(options: ReadonlyArray<{ value: T; label: string }>, value: T) =>
  options.find(option => option.value === value)?.label ?? value;

// O resumo de cada seção na lista de Ajustes.
export function sectionSummary(section: SettingsSection, config: AppConfig): string {
  switch (section) {
    case 'vehicle': {
      const unit = fuelUnit(config.fuelType);
      // "Flex (gasolina e etanol)" é longo para o resumo.
      const fuel = config.fuelType === 'flex' ? 'Flex' : label(FUEL_OPTIONS, config.fuelType);
      return [
        label(VEHICLE_OPTIONS, config.vehicleType),
        fuel,
        formatConsumption(config.averageConsumptionTenths, unit),
        `${formatCents(config.fuelPriceCents)}/${unit}`,
      ].join(' · ');
    }
    case 'platforms':
      return config.platforms.map(platform => PLATFORM_LABELS[platform]).join(', ');
    case 'costs': {
      const fixed =
        config.fixedMonthlyCostCents > 0
          ? `Custo fixo ${formatCents(config.fixedMonthlyCostCents)}/mês em ${config.plannedDaysPerMonth ?? DEFAULT_PLANNED_DAYS_PER_MONTH} dias`
          : 'Sem custo fixo';
      const goal = config.monthlyGoalCents === null ? 'Sem meta' : `Meta ${formatCents(config.monthlyGoalCents)}`;
      return `${fixed} · ${goal}`;
    }
  }
}
