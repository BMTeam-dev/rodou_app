import type { Expense, Refuel, Shift } from '../../../services/database/models';
import { dayDetailView, expenseRow, refuelRow, shiftRow } from '../dayDetailRules';

const settings = { fixedMonthlyCostCents: 0, plannedDaysPerMonth: null, fuelType: 'gasolina' as const };

const baseShift: Shift = {
  id: 's1',
  date: '2026-12-21',
  entryType: 'ao_vivo',
  startedAt: '2026-12-21T08:00:00-03:00',
  endedAt: '2026-12-21T16:30:00-03:00',
  durationMinutes: 510,
  startKm: 1000,
  endKm: 1120,
  kmDriven: 120,
  fuelPriceSnapshotCents: 600,
  consumptionSnapshotTenths: 120,
  fuelCostCents: 6000,
  earnings: [
    { platform: 'uber', amountCents: 20000 },
    { platform: '99', amountCents: 10000 },
    { platform: 'ifood', amountCents: 0 },
  ],
  createdAt: '2026-12-21T08:00:00-03:00',
  updatedAt: '2026-12-21T16:30:00-03:00',
};

const expense: Expense = {
  id: 'e1',
  date: '2026-12-21',
  category: 'alimentacao',
  amountCents: 2500,
  description: 'Almoço',
  createdAt: '2026-12-21T12:00:00-03:00',
};

const refuel: Refuel = {
  id: 'r1',
  date: '2026-12-21',
  amountCents: 20000,
  quantityHundredths: 3180,
  odometerKm: null,
  createdAt: '2026-12-21T07:30:00-03:00',
};

describe('shiftRow', () => {
  it('turno ao vivo: plataformas com ganho, horário, duração e km', () => {
    expect(shiftRow(baseShift)).toEqual({
      key: 's1',
      title: 'Uber, 99',
      subtitle: '08:00 a 16:30 · 8 h 30 min · 120 km',
      value: 'R$ 300,00',
      route: { name: 'EditShift', params: { shiftId: 's1' } },
    });
  });

  it('registro rápido abre o próprio formulário', () => {
    const quick = { ...baseShift, entryType: 'rapido' as const, startedAt: null, endedAt: null };
    expect(shiftRow(quick)).toMatchObject({
      subtitle: 'Registro rápido · 8 h 30 min · 120 km',
      route: { name: 'QuickShift', params: { shiftId: 's1' } },
    });
  });

  it('turno em andamento, ainda sem ganhos', () => {
    const open = {
      ...baseShift,
      endedAt: null,
      durationMinutes: null,
      endKm: null,
      kmDriven: null,
      fuelCostCents: null,
      earnings: [],
    };
    expect(shiftRow(open)).toMatchObject({
      title: 'Turno em andamento',
      subtitle: 'Desde 08:00',
      value: '—',
      route: { name: 'EditShift' },
    });
  });

  it('turno encerrado sem nenhum ganho', () => {
    expect(shiftRow({ ...baseShift, earnings: [] }).title).toBe('Turno sem ganhos');
  });
});

describe('expenseRow e refuelRow', () => {
  it('despesa com categoria, descrição e valor', () => {
    expect(expenseRow(expense)).toEqual({
      key: 'e1',
      title: 'Alimentação',
      subtitle: 'Almoço',
      value: 'R$ 25,00',
      route: { name: 'Expense', params: { expenseId: 'e1' } },
    });
  });

  it('abastecimento de GNV em m³', () => {
    expect(refuelRow(refuel, 'm³').subtitle).toBe('31,80 m³');
    const view = dayDetailView([], [], [refuel], { ...settings, fuelType: 'gnv' });
    expect(view.refuels[0].subtitle).toBe('31,80 m³');
  });

  it('abastecimento com litros', () => {
    expect(refuelRow(refuel, 'l')).toEqual({
      key: 'r1',
      title: 'Abastecimento',
      subtitle: '31,80 l',
      value: 'R$ 200,00',
      route: { name: 'Refuel', params: { refuelId: 'r1' } },
    });
  });
});

describe('dayDetailView', () => {
  it('o abastecimento aparece, mas não entra no lucro (C10, C11)', () => {
    const view = dayDetailView([baseShift], [expense], [refuel], settings);
    // R$ 300,00 − R$ 60,00 de combustível − R$ 25,00 de despesa
    expect(view.summary?.netProfitCents).toBe(21500);
    expect(view.refuels).toHaveLength(1);
  });

  it('dia só com abastecimento tem lucro zero', () => {
    expect(dayDetailView([], [], [refuel], settings).summary?.netProfitCents).toBe(0);
  });

  it('dia sem nenhum registro (tudo excluído)', () => {
    expect(dayDetailView([], [], [], settings).summary).toBeNull();
  });
});
