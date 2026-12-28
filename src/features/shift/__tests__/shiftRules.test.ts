import {
  buildCloseInput,
  buildQuickInput,
  fuelPriceQuestion,
  quickDurationMinutes,
  validateQuickShift,
  isLongShift,
  toEarnings,
  validateEndKm,
  validateEndTime,
  validateFuelPrice,
  validateStartKm,
} from '../shiftRules';

describe('validateStartKm', () => {
  it('exige o km', () => {
    expect(validateStartKm(null)).toBe('Informe o km do painel.');
  });

  it('aceita qualquer km do painel, inclusive zero (carro novo)', () => {
    expect(validateStartKm(0)).toBeNull();
    expect(validateStartKm(123456)).toBeNull();
  });
});

describe('preço do combustível ao iniciar (C23)', () => {
  it('exige um preço maior que zero', () => {
    expect(validateFuelPrice(null)).toBe('Informe o preço do combustível.');
    expect(validateFuelPrice(0)).toBe('Informe o preço do combustível.');
    expect(validateFuelPrice(629)).toBeNull();
  });

  it('pergunta pelo combustível do veículo', () => {
    expect(fuelPriceQuestion('gasolina')).toBe('Quanto está a gasolina hoje?');
    expect(fuelPriceQuestion('flex')).toBe('Quanto está o combustível hoje?');
  });
});

describe('validateEndKm', () => {
  it('exige o km', () => {
    expect(validateEndKm(null, 45210)).toBe('Informe o km do painel.');
  });

  it('bloqueia km final menor que o inicial (F2.1)', () => {
    expect(validateEndKm(45209, 45210)).toBe(
      'O km final não pode ser menor que o inicial (45210 km).',
    );
  });

  it('aceita igual (não rodou) ou maior', () => {
    expect(validateEndKm(45210, 45210)).toBeNull();
    expect(validateEndKm(45410, 45210)).toBeNull();
  });
});

describe('isLongShift', () => {
  const start = new Date('2026-12-19T08:00:00-03:00');

  it('mais de 16 h pede confirmação', () => {
    expect(isLongShift(start, new Date('2026-12-20T00:01:00-03:00'))).toBe(true);
  });

  it('16 h exatas ou menos, não', () => {
    expect(isLongShift(start, new Date('2026-12-20T00:00:00-03:00'))).toBe(false);
    expect(isLongShift(start, new Date('2026-12-19T18:00:00-03:00'))).toBe(false);
  });
});

describe('validateEndTime', () => {
  const start = new Date('2026-12-19T08:00:00-03:00');
  const now = new Date('2026-12-20T10:00:00-03:00');

  it('exige a hora', () => {
    expect(validateEndTime(start, null, now)).toBe('Informe a hora em que você parou.');
  });

  it('o fim precisa ser depois do início', () => {
    expect(validateEndTime(start, new Date('2026-12-19T07:00:00-03:00'), now)).toBe(
      'O fim precisa ser depois do início (08:00).',
    );
    expect(validateEndTime(start, start, now)).not.toBeNull();
  });

  it('o fim não pode ser no futuro', () => {
    expect(validateEndTime(start, new Date('2026-12-20T11:00:00-03:00'), now)).toBe(
      'O fim não pode ser depois de agora.',
    );
  });

  it('aceita entre o início e agora', () => {
    expect(validateEndTime(start, new Date('2026-12-19T18:30:00-03:00'), now)).toBeNull();
    expect(validateEndTime(start, now, now)).toBeNull();
  });
});

describe('toEarnings', () => {
  it('só grava plataformas com valor, na ordem da configuração', () => {
    expect(
      toEarnings(['uber', '99', 'ifood'], { ifood: 4550, uber: 12000, '99': null }),
    ).toEqual([
      { platform: 'uber', amountCents: 12000 },
      { platform: 'ifood', amountCents: 4550 },
    ]);
  });

  it('zero e vazio são "não trabalhei nessa plataforma"; total zero é permitido', () => {
    expect(toEarnings(['uber', '99'], { uber: 0 })).toEqual([]);
  });

  it('ignora valor de plataforma que não está na configuração', () => {
    expect(toEarnings(['uber'], { uber: 100, rappi: 500 })).toEqual([
      { platform: 'uber', amountCents: 100 },
    ]);
  });
});

describe('buildCloseInput', () => {
  it('grava o snapshot da configuração e o custo de combustível (F2.3)', () => {
    const endedAt = new Date('2026-12-20T18:00:00-03:00');
    expect(
      buildCloseInput({
        startKm: 45210,
        endKm: 45410,
        endedAt,
        config: { fuelPriceCents: 600, averageConsumptionTenths: 100, platforms: ['uber', '99'] },
        amounts: { uber: 20000, '99': 10000 },
      }),
    ).toEqual({
      endedAt,
      endKm: 45410,
      fuelPriceSnapshotCents: 600,
      consumptionSnapshotTenths: 100,
      fuelCostCents: 12000, // 200 km a R$ 6,00/l e 10 km/l
      earnings: [
        { platform: 'uber', amountCents: 20000 },
        { platform: '99', amountCents: 10000 },
      ],
    });
  });

  it('turno sem km rodado não tem custo', () => {
    const input = buildCloseInput({
      startKm: 100,
      endKm: 100,
      endedAt: new Date(),
      config: { fuelPriceCents: 600, averageConsumptionTenths: 100, platforms: ['uber'] },
      amounts: {},
    });
    expect(input.fuelCostCents).toBe(0);
    expect(input.earnings).toEqual([]);
  });
});

describe('validateQuickShift (F2.2)', () => {
  const valid = { date: '2026-12-19', hours: 8, minutes: 30, kmDriven: 180 };

  it('formulário válido', () => {
    expect(validateQuickShift(valid, '2026-12-20')).toEqual({});
  });

  it('exige o dia e não aceita dia futuro', () => {
    expect(validateQuickShift({ ...valid, date: null }, '2026-12-20').date).toBe('Escolha o dia.');
    expect(validateQuickShift({ ...valid, date: '2026-12-21' }, '2026-12-20').date).toBe(
      'O dia não pode ser depois de hoje.',
    );
    expect(validateQuickShift({ ...valid, date: '2026-12-20' }, '2026-12-20')).toEqual({});
  });

  it('horas ou minutos inválidos bloqueiam, em vez de contar como zero', () => {
    const form = { ...valid, hours: 'invalid' as const, minutes: 30 };
    expect(validateQuickShift(form, '2026-12-20').duration).toMatch('números inteiros');
    expect(quickDurationMinutes(form)).toBe(0);
  });

  it('duração maior que zero', () => {
    expect(
      validateQuickShift({ ...valid, hours: null, minutes: null }, '2026-12-20').duration,
    ).toBe('Informe quanto tempo durou o turno.');
    expect(validateQuickShift({ ...valid, hours: 0, minutes: 0 }, '2026-12-20').duration).toBe(
      'Informe quanto tempo durou o turno.',
    );
    expect(validateQuickShift({ ...valid, hours: null, minutes: 45 }, '2026-12-20')).toEqual({});
    expect(validateQuickShift({ ...valid, hours: 3, minutes: null }, '2026-12-20')).toEqual({});
  });

  it('minutos de 0 a 59', () => {
    expect(validateQuickShift({ ...valid, minutes: 60 }, '2026-12-20').duration).toBe(
      'Os minutos vão de 0 a 59.',
    );
  });

  it('km rodados obrigatório, zero aceito', () => {
    expect(validateQuickShift({ ...valid, kmDriven: null }, '2026-12-20').kmDriven).toBe(
      'Informe os km rodados (pode ser 0).',
    );
    expect(validateQuickShift({ ...valid, kmDriven: 0 }, '2026-12-20')).toEqual({});
  });

  it('duração em minutos', () => {
    expect(quickDurationMinutes({ hours: 8, minutes: 30 })).toBe(510);
    expect(quickDurationMinutes({ hours: null, minutes: 45 })).toBe(45);
  });
});

describe('buildQuickInput', () => {
  it('snapshot da configuração e custo de combustível pelos km rodados (F2.3)', () => {
    expect(
      buildQuickInput({
        date: '2026-12-19',
        durationMinutes: 510,
        kmDriven: 180,
        config: { fuelPriceCents: 660, averageConsumptionTenths: 100, platforms: ['uber', '99'] },
        amounts: { '99': 21000 },
      }),
    ).toEqual({
      date: '2026-12-19',
      durationMinutes: 510,
      kmDriven: 180,
      fuelPriceSnapshotCents: 660,
      consumptionSnapshotTenths: 100,
      fuelCostCents: 11880, // 18 l a R$ 6,60
      earnings: [{ platform: '99', amountCents: 21000 }],
    });
  });
});
