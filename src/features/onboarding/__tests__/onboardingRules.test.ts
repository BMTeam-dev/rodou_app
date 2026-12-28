import {
  EMPTY_DRAFT,
  fuelUnit,
  isStepValid,
  ONBOARDING_STEPS,
  OPTIONAL_STEPS,
  skipStep,
  toConfigInput,
  togglePlatform,
  validateStep,
  type OnboardingDraft,
} from '../onboardingRules';

const complete: OnboardingDraft = {
  vehicleType: 'carro',
  fuelType: 'flex',
  consumptionTenths: 105,
  fuelPriceCents: 589,
  platforms: ['uber', '99'],
  fixedMonthlyCostCents: 260000,
  plannedDaysPerMonth: 22,
  monthlyGoalCents: 400000,
};

describe('passos', () => {
  it('seguem a ordem do fluxo 1 (docs/04)', () => {
    expect(ONBOARDING_STEPS).toEqual(['vehicle', 'fuel', 'price', 'platforms', 'fixedCost', 'goal']);
  });

  it('só custo fixo e meta podem ser pulados', () => {
    expect([...OPTIONAL_STEPS]).toEqual(['fixedCost', 'goal']);
  });
});

describe('validateStep', () => {
  it('rascunho vazio não passa dos obrigatórios', () => {
    expect(isStepValid('vehicle', EMPTY_DRAFT)).toBe(false);
    expect(validateStep('fuel', EMPTY_DRAFT)).toEqual({
      fuelType: 'Escolha o combustível.',
      consumptionTenths: 'Informe quantos km faz com 1 l.',
    });
    expect(isStepValid('price', EMPTY_DRAFT)).toBe(false);
    expect(validateStep('platforms', EMPTY_DRAFT)).toEqual({
      platforms: 'Escolha pelo menos uma plataforma.',
    });
  });

  it('opcionais vazios passam', () => {
    expect(isStepValid('fixedCost', EMPTY_DRAFT)).toBe(true);
    expect(isStepValid('goal', EMPTY_DRAFT)).toBe(true);
  });

  it('rascunho completo passa em todos', () => {
    for (const step of ONBOARDING_STEPS) {
      expect(validateStep(step, complete)).toEqual({});
    }
  });

  it('consumo e preço precisam ser maiores que zero', () => {
    expect(isStepValid('fuel', { ...complete, consumptionTenths: 0 })).toBe(false);
    expect(isStepValid('price', { ...complete, fuelPriceCents: 0 })).toBe(false);
  });

  it('mensagem de consumo do GNV fala em m³', () => {
    expect(validateStep('fuel', { ...EMPTY_DRAFT, fuelType: 'gnv' }).consumptionTenths).toBe(
      'Informe quantos km faz com 1 m³.',
    );
  });

  it('dias planejados de 1 a 31, ou em branco', () => {
    expect(isStepValid('fixedCost', { ...complete, plannedDaysPerMonth: 1 })).toBe(true);
    expect(isStepValid('fixedCost', { ...complete, plannedDaysPerMonth: 31 })).toBe(true);
    expect(isStepValid('fixedCost', { ...complete, plannedDaysPerMonth: null })).toBe(true);
    expect(validateStep('fixedCost', { ...complete, plannedDaysPerMonth: 0 })).toEqual({
      plannedDaysPerMonth: 'Informe de 1 a 31 dias.',
    });
    expect(isStepValid('fixedCost', { ...complete, plannedDaysPerMonth: 32 })).toBe(false);
  });

  it('custo fixo zero é aceito (≥ 0)', () => {
    expect(isStepValid('fixedCost', { ...complete, fixedMonthlyCostCents: 0 })).toBe(true);
  });

  it('meta zero não é aceita (> 0)', () => {
    expect(isStepValid('goal', { ...complete, monthlyGoalCents: 0 })).toBe(false);
  });
});

describe('fuelUnit', () => {
  it('m³ para GNV, litro para o resto', () => {
    expect(fuelUnit('gnv')).toBe('m³');
    expect(fuelUnit('gasolina')).toBe('l');
    expect(fuelUnit('flex')).toBe('l');
    expect(fuelUnit(null)).toBe('l');
  });
});

describe('skipStep', () => {
  it('pular custo fixo apaga custo e dias', () => {
    const skipped = skipStep('fixedCost', complete);
    expect(skipped.fixedMonthlyCostCents).toBeNull();
    expect(skipped.plannedDaysPerMonth).toBeNull();
    expect(skipped.monthlyGoalCents).toBe(400000);
  });

  it('pular meta apaga só a meta', () => {
    expect(skipStep('goal', complete)).toEqual({ ...complete, monthlyGoalCents: null });
  });

  it('passo obrigatório não pode ser pulado', () => {
    expect(() => skipStep('price', complete)).toThrow();
  });
});

describe('toConfigInput', () => {
  it('monta a configuração com o onboarding concluído', () => {
    expect(toConfigInput(complete)).toEqual({
      vehicleType: 'carro',
      fuelType: 'flex',
      averageConsumptionTenths: 105,
      fuelPriceCents: 589,
      platforms: ['uber', '99'],
      fixedMonthlyCostCents: 260000,
      plannedDaysPerMonth: 22,
      monthlyGoalCents: 400000,
      onboardingCompleted: true,
    });
  });

  it('opcionais pulados: custo fixo 0, dias e meta nulos', () => {
    const draft = skipStep('goal', skipStep('fixedCost', complete));
    expect(toConfigInput(draft)).toMatchObject({
      fixedMonthlyCostCents: 0,
      plannedDaysPerMonth: null,
      monthlyGoalCents: null,
    });
  });

  it('recusa rascunho incompleto', () => {
    expect(() => toConfigInput({ ...complete, platforms: [] })).toThrow('platforms');
    expect(() => toConfigInput(EMPTY_DRAFT)).toThrow('vehicle');
  });
});

describe('togglePlatform', () => {
  it('marca e desmarca', () => {
    expect(togglePlatform([], 'ifood')).toEqual(['ifood']);
    expect(togglePlatform(['ifood', 'uber'], 'ifood')).toEqual(['uber']);
  });

  it('mantém a ordem da lista de plataformas, não a dos toques', () => {
    const tapped = togglePlatform(togglePlatform(togglePlatform([], 'loggi'), 'uber'), '99');
    expect(tapped).toEqual(['uber', '99', 'loggi']);
  });
});

describe('dias planejados inválidos', () => {
  it('bloqueiam o passo, em vez de virar "não informado"', () => {
    const draft: OnboardingDraft = { ...EMPTY_DRAFT, plannedDaysPerMonth: 'invalid' };
    expect(validateStep('fixedCost', draft).plannedDaysPerMonth).toBe('Informe de 1 a 31 dias.');
  });
});
