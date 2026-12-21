import { summarizeDay } from '../../../domain/calculations/daySummary';
import {
  calcSections,
  formatConsumption,
  personalFixedCostLine,
  personalFuelLine,
} from '../howWeCalculateContent';

const config = {
  fuelType: 'gasolina' as const,
  fuelPriceCents: 629,
  averageConsumptionTenths: 105,
  fixedMonthlyCostCents: 85000,
  plannedDaysPerMonth: 22,
};

describe('formatConsumption', () => {
  it('sem ",0" quando é inteiro', () => {
    expect(formatConsumption(105, 'l')).toBe('10,5 km/l');
    expect(formatConsumption(100, 'l')).toBe('10 km/l');
    expect(formatConsumption(132, 'm³')).toBe('13,2 km/m³');
  });
});

describe('personalFuelLine (F2.3)', () => {
  it('preço ÷ consumo, com a conta do turno para 1 km', () => {
    expect(personalFuelLine(config)).toBe('R$ 6,29 por litro ÷ 10,5 km/l = cerca de R$ 0,60 por km rodado.');
  });

  it('GNV em m³', () => {
    expect(personalFuelLine({ ...config, fuelType: 'gnv', fuelPriceCents: 499, averageConsumptionTenths: 130 })).toBe(
      'R$ 4,99 por m³ ÷ 13 km/m³ = cerca de R$ 0,38 por km rodado.',
    );
  });
});

describe('personalFixedCostLine (C7)', () => {
  it('custo do mês ÷ dias planejados', () => {
    expect(personalFixedCostLine(config)).toBe('R$ 850,00 por mês ÷ 22 dias = R$ 38,64 em cada dia trabalhado.');
  });

  it('26 dias quando não informou', () => {
    expect(personalFixedCostLine({ ...config, plannedDaysPerMonth: null })).toBe(
      'R$ 850,00 por mês ÷ 26 dias (você não informou os dias, então contamos 26) = R$ 32,69 em cada dia trabalhado.',
    );
  });

  it('sem custo fixo', () => {
    expect(personalFixedCostLine({ ...config, fixedMonthlyCostCents: 0 })).toContain('não informou custo fixo');
  });
});

describe('calcSections', () => {
  it('só põe "Com os seus números" quando há configuração', () => {
    expect(calcSections(null).some(section => section.personal)).toBe(false);
    expect(calcSections(config).filter(section => section.personal).map(section => section.key)).toEqual([
      'fuel',
      'fixedCost',
    ]);
  });

  it('o exemplo do texto bate com o cálculo do app (Dia básico de docs/09)', () => {
    const summary = summarizeDay(
      [{ durationMinutes: 480, kmDriven: 200, fuelCostCents: 12000, earnings: [{ amountCents: 30000 }] }],
      [],
      { fixedMonthlyCostCents: 0, plannedDaysPerMonth: null },
    );
    const text = calcSections(null)
      .map(section => section.example ?? '')
      .join(' ');
    expect(summary.netProfitCents).toBe(18000);
    expect(text).toContain('o lucro é R$ 180,00');
    expect(summary.profitPerHourCents).toBe(2250);
    expect(text).toContain('R$ 22,50 por hora');
  });
});
