import type { AppConfig } from '../../../services/database/models';
import { toConfigInput } from '../../onboarding/onboardingRules';
import { draftFromConfig, goalWasSet, sectionSummary, validateSection } from '../settingsRules';

const config: AppConfig = {
  vehicleType: 'carro',
  fuelType: 'gasolina',
  averageConsumptionTenths: 120,
  fuelPriceCents: 629,
  platforms: ['uber', '99'],
  fixedMonthlyCostCents: 120000,
  plannedDaysPerMonth: 27,
  monthlyGoalCents: 80000,
  onboardingCompleted: true,
  createdAt: '2026-12-20T10:00:00-03:00',
  updatedAt: '2026-12-20T10:00:00-03:00',
};

describe('sectionSummary', () => {
  it('veículo e combustível', () => {
    expect(sectionSummary('vehicle', config)).toBe('Carro · Gasolina · 12 km/l · R$ 6,29/l');
    expect(sectionSummary('vehicle', { ...config, vehicleType: 'moto', fuelType: 'gnv' })).toBe(
      'Moto · GNV · 12 km/m³ · R$ 6,29/m³',
    );
    expect(sectionSummary('vehicle', { ...config, fuelType: 'flex', averageConsumptionTenths: 105 })).toBe(
      'Carro · Flex · 10,5 km/l · R$ 6,29/l',
    );
  });

  it('plataformas', () => {
    expect(sectionSummary('platforms', config)).toBe('Uber, 99');
  });

  it('custo fixo e meta, com os 26 dias de C7 quando não informado', () => {
    expect(sectionSummary('costs', config)).toBe('Custo fixo R$ 1.200,00/mês em 27 dias · Meta R$ 800,00');
    expect(sectionSummary('costs', { ...config, plannedDaysPerMonth: null })).toBe(
      'Custo fixo R$ 1.200,00/mês em 26 dias · Meta R$ 800,00',
    );
    expect(sectionSummary('costs', { ...config, fixedMonthlyCostCents: 0, monthlyGoalCents: null })).toBe(
      'Sem custo fixo · Sem meta',
    );
  });
});

describe('draftFromConfig', () => {
  it('volta à mesma configuração sem mudar nada', () => {
    expect(toConfigInput(draftFromConfig(config))).toEqual({
      vehicleType: 'carro',
      fuelType: 'gasolina',
      averageConsumptionTenths: 120,
      fuelPriceCents: 629,
      platforms: ['uber', '99'],
      fixedMonthlyCostCents: 120000,
      plannedDaysPerMonth: 27,
      monthlyGoalCents: 80000,
      onboardingCompleted: true,
    });
  });

  it('custo fixo zero aparece em branco e volta a zero', () => {
    const draft = draftFromConfig({ ...config, fixedMonthlyCostCents: 0 });
    expect(draft.fixedMonthlyCostCents).toBeNull();
    expect(toConfigInput(draft).fixedMonthlyCostCents).toBe(0);
  });

  it('esvaziar a meta tira a meta', () => {
    const draft = { ...draftFromConfig(config), monthlyGoalCents: null };
    expect(toConfigInput(draft).monthlyGoalCents).toBeNull();
  });
});

describe('validateSection', () => {
  const draft = draftFromConfig(config);

  it('valida só os campos da seção, com as regras do onboarding', () => {
    expect(validateSection('vehicle', { ...draft, consumptionTenths: null, fuelPriceCents: null })).toEqual({
      consumptionTenths: 'Informe quantos km faz com 1 l.',
      fuelPriceCents: 'Informe o preço do combustível.',
    });
    expect(validateSection('platforms', { ...draft, platforms: [] })).toEqual({
      platforms: 'Escolha pelo menos uma plataforma.',
    });
    expect(validateSection('costs', { ...draft, plannedDaysPerMonth: 40 })).toEqual({
      plannedDaysPerMonth: 'Informe de 1 a 31 dias.',
    });
    expect(validateSection('costs', draft)).toEqual({});
  });
});

describe('goalWasSet (meta_definida, docs/07)', () => {
  it('ao criar ou mudar a meta, não ao manter nem ao tirar', () => {
    expect(goalWasSet(null, 80000)).toBe(true);
    expect(goalWasSet(80000, 100000)).toBe(true);
    expect(goalWasSet(80000, 80000)).toBe(false);
    expect(goalWasSet(80000, null)).toBe(false);
  });
});
