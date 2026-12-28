import {
  PLATFORMS,
  type AppConfigInput,
  type FuelType,
  type Platform,
  type VehicleType,
} from '../../services/database/models';
import type { Cents } from '../../shared/money';
import type { NumberInput } from '../../shared/numberInput';

// F1 (docs/03) em passos, na ordem do fluxo 1 (docs/04). Custo fixo e dias
// planejados dividem um passo porque os dias só servem para ratear o custo
// fixo (C7).
export const ONBOARDING_STEPS = [
  'vehicle',
  'fuel',
  'price',
  'platforms',
  'fixedCost',
  'goal',
] as const;
export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

// Passos com "Pular" (docs/04, fluxo 1).
export const OPTIONAL_STEPS: ReadonlySet<OnboardingStep> = new Set(['fixedCost', 'goal']);

export type OnboardingDraft = {
  vehicleType: VehicleType | null;
  fuelType: FuelType | null;
  consumptionTenths: number | null;
  fuelPriceCents: Cents | null;
  platforms: Platform[];
  fixedMonthlyCostCents: Cents | null;
  plannedDaysPerMonth: NumberInput;
  monthlyGoalCents: Cents | null;
};

export const EMPTY_DRAFT: OnboardingDraft = {
  vehicleType: null,
  fuelType: null,
  consumptionTenths: null,
  fuelPriceCents: null,
  platforms: [],
  fixedMonthlyCostCents: null,
  plannedDaysPerMonth: null,
  monthlyGoalCents: null,
};

export type DraftField = keyof OnboardingDraft;
export type StepErrors = Partial<Record<DraftField, string>>;

// GNV é vendido e medido em metro cúbico (F1: km/m³).
export function fuelUnit(fuelType: FuelType | null): 'm³' | 'l' {
  return fuelType === 'gnv' ? 'm³' : 'l';
}

// Mensagens curtas, na linguagem do motorista (docs/05). Vazio = pode avançar.
export function validateStep(step: OnboardingStep, draft: OnboardingDraft): StepErrors {
  const errors: StepErrors = {};
  switch (step) {
    case 'vehicle':
      if (!draft.vehicleType) {
        errors.vehicleType = 'Escolha carro ou moto.';
      }
      break;
    case 'fuel':
      if (!draft.fuelType) {
        errors.fuelType = 'Escolha o combustível.';
      }
      if (!draft.consumptionTenths) {
        errors.consumptionTenths = 'Informe quantos km faz com 1 ' + fuelUnit(draft.fuelType) + '.';
      }
      break;
    case 'price':
      if (!draft.fuelPriceCents) {
        errors.fuelPriceCents = 'Informe o preço do combustível.';
      }
      break;
    case 'platforms':
      if (draft.platforms.length === 0) {
        errors.platforms = 'Escolha pelo menos uma plataforma.';
      }
      break;
    case 'fixedCost':
      if (
        draft.plannedDaysPerMonth !== null &&
        (draft.plannedDaysPerMonth === 'invalid' || draft.plannedDaysPerMonth < 1 || draft.plannedDaysPerMonth > 31)
      ) {
        errors.plannedDaysPerMonth = 'Informe de 1 a 31 dias.';
      }
      break;
    case 'goal':
      if (draft.monthlyGoalCents === 0) {
        errors.monthlyGoalCents = 'A meta precisa ser maior que zero.';
      }
      break;
  }
  return errors;
}

export function isStepValid(step: OnboardingStep, draft: OnboardingDraft): boolean {
  return Object.keys(validateStep(step, draft)).length === 0;
}

// "Pular" descarta o que foi digitado no passo: pular e depois ver um valor
// salvo seria pior do que ter que digitar de novo.
export function skipStep(step: OnboardingStep, draft: OnboardingDraft): OnboardingDraft {
  switch (step) {
    case 'fixedCost':
      return { ...draft, fixedMonthlyCostCents: null, plannedDaysPerMonth: null };
    case 'goal':
      return { ...draft, monthlyGoalCents: null };
    default:
      throw new Error(`O passo ${step} é obrigatório e não pode ser pulado`);
  }
}

// Configuração pronta para o repositório. Só chamada depois de todos os
// passos validados; um campo obrigatório faltando aqui é erro de programação.
export function toConfigInput(draft: OnboardingDraft): AppConfigInput {
  const invalid = ONBOARDING_STEPS.find(step => !isStepValid(step, draft));
  if (invalid) {
    throw new Error(`Onboarding incompleto no passo ${invalid}`);
  }
  const { vehicleType, fuelType, consumptionTenths, fuelPriceCents, plannedDaysPerMonth } = draft;
  if (!vehicleType || !fuelType || !consumptionTenths || !fuelPriceCents || plannedDaysPerMonth === 'invalid') {
    throw new Error('Onboarding incompleto');
  }
  return {
    vehicleType,
    fuelType,
    averageConsumptionTenths: consumptionTenths,
    fuelPriceCents,
    platforms: draft.platforms,
    fixedMonthlyCostCents: draft.fixedMonthlyCostCents ?? 0,
    // null = não informado; o cálculo usa o padrão (C7)
    plannedDaysPerMonth,
    monthlyGoalCents: draft.monthlyGoalCents,
    onboardingCompleted: true,
  };
}

// Mantém a ordem de PLATFORMS, e não a ordem dos toques: é a ordem dos
// campos de valor ao encerrar o turno (T5).
export function togglePlatform(platforms: Platform[], platform: Platform): Platform[] {
  const selected = new Set(platforms);
  if (selected.has(platform)) {
    selected.delete(platform);
  } else {
    selected.add(platform);
  }
  return PLATFORMS.filter(p => selected.has(p));
}
