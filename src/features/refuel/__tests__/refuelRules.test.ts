import { buildRefuel, priceUpdatedMessage, refuelFormFrom, validateRefuel } from '../refuelRules';

const valid = { date: '2026-12-20', amountCents: 20000, quantityHundredths: 3180, odometerKm: null };

describe('validateRefuel (F3)', () => {
  it('formulário válido, km opcional', () => {
    expect(validateRefuel(valid, '2026-12-20', 'l')).toEqual({});
    expect(validateRefuel({ ...valid, odometerKm: 45210 }, '2026-12-20', 'l')).toEqual({});
  });

  it('valor obrigatório e maior que zero', () => {
    expect(validateRefuel({ ...valid, amountCents: null }, '2026-12-20', 'l').amountCents).toBe(
      'Informe quanto você pagou.',
    );
    expect(validateRefuel({ ...valid, amountCents: 0 }, '2026-12-20', 'l').amountCents).toBe(
      'Informe quanto você pagou.',
    );
  });

  it('quantidade obrigatória, na unidade do combustível', () => {
    expect(
      validateRefuel({ ...valid, quantityHundredths: null }, '2026-12-20', 'l').quantityHundredths,
    ).toBe('Informe quantos litros abasteceu.');
    expect(
      validateRefuel({ ...valid, quantityHundredths: 0 }, '2026-12-20', 'm³').quantityHundredths,
    ).toBe('Informe quantos m³ abasteceu.');
  });

  it('preço por unidade que arredonda para zero é recusado', () => {
    expect(
      validateRefuel({ ...valid, amountCents: 100, quantityHundredths: 30000 }, '2026-12-20', 'l')
        .quantityHundredths,
    ).toBe('Confira o valor e a quantidade.');
  });

  it('dia obrigatório e não no futuro', () => {
    expect(validateRefuel({ ...valid, date: null }, '2026-12-20', 'l').date).toBe('Escolha o dia.');
    expect(validateRefuel({ ...valid, date: '2026-12-21' }, '2026-12-20', 'l').date).toBe(
      'O dia não pode ser depois de hoje.',
    );
  });
});

describe('buildRefuel', () => {
  it('registro e preço novo (valor ÷ quantidade)', () => {
    expect(buildRefuel({ ...valid, odometerKm: 45210 })).toEqual({
      input: { date: '2026-12-20', amountCents: 20000, quantityHundredths: 3180, odometerKm: 45210 },
      fuelPriceCents: 629,
    });
  });

  it('recusa formulário incompleto', () => {
    expect(() => buildRefuel({ ...valid, amountCents: null })).toThrow();
  });
});

describe('priceUpdatedMessage', () => {
  it('mensagem do fluxo 4', () => {
    expect(priceUpdatedMessage(629)).toBe('Preço do combustível atualizado para R$ 6,29.');
  });
});

describe('refuelFormFrom', () => {
  it('preenche o formulário com o abastecimento gravado', () => {
    const refuel = {
      id: 'r',
      date: '2026-12-15',
      amountCents: 15000,
      quantityHundredths: 2500,
      odometerKm: null,
      createdAt: '2026-12-15T07:00:00-03:00',
    };
    expect(refuelFormFrom(refuel)).toEqual({
      date: '2026-12-15',
      amountCents: 15000,
      quantityHundredths: 2500,
      odometerKm: null,
    });
    expect(buildRefuel(refuelFormFrom(refuel)).input).toEqual({
      date: '2026-12-15',
      amountCents: 15000,
      quantityHundredths: 2500,
      odometerKm: null,
    });
  });
});
