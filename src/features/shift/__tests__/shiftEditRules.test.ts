import {
  amountsFromEarnings,
  buildClosedLiveUpdate,
  buildOpenUpdate,
  buildQuickUpdate,
  editablePlatforms,
  endDayOptions,
  liveShiftFormFrom,
  snapshotFuelCostCents,
  splitDuration,
  validateLiveShift,
  type LiveShiftForm,
} from '../shiftEditRules';

// Snapshot do turno: R$ 6,00/l e 10 km/l. A configuração atual não entra.
const snapshot = { fuelPriceSnapshotCents: 600, consumptionSnapshotTenths: 100 };

describe('editablePlatforms', () => {
  it('configuradas mais as que já têm ganho no turno, na ordem de PLATFORMS', () => {
    expect(editablePlatforms(['uber', '99'], [{ platform: 'ifood', amountCents: 5000 }])).toEqual([
      'uber',
      '99',
      'ifood',
    ]);
    expect(editablePlatforms(['99', 'uber'], [{ platform: 'uber', amountCents: 100 }])).toEqual(['uber', '99']);
  });
});

describe('amountsFromEarnings e splitDuration', () => {
  it('preenchem o formulário com o turno gravado', () => {
    expect(amountsFromEarnings([{ platform: 'uber', amountCents: 30000 }])).toEqual({ uber: 30000 });
    expect(splitDuration(150)).toEqual({ hours: 2, minutes: 30 });
    expect(splitDuration(45)).toEqual({ hours: 0, minutes: 45 });
  });
});

describe('snapshotFuelCostCents (F2.3)', () => {
  it('usa o snapshot do turno', () => {
    expect(snapshotFuelCostCents(snapshot, 200)).toBe(12000);
    expect(snapshotFuelCostCents({ fuelPriceSnapshotCents: 629, consumptionSnapshotTenths: 105 }, 100)).toBe(5990);
  });

  it('recusa turno sem snapshot', () => {
    expect(() => snapshotFuelCostCents({ fuelPriceSnapshotCents: null, consumptionSnapshotTenths: null }, 10)).toThrow();
  });
});

describe('buildQuickUpdate', () => {
  it('recalcula o custo com o snapshot e mantém só os ganhos > 0', () => {
    expect(
      buildQuickUpdate({
        shift: snapshot,
        date: '2026-12-19',
        durationMinutes: 300,
        kmDriven: 150,
        platforms: ['uber', '99'],
        amounts: { uber: 25000, '99': 0 },
      }),
    ).toEqual({
      date: '2026-12-19',
      durationMinutes: 300,
      kmDriven: 150,
      fuelCostCents: 9000,
      earnings: [{ platform: 'uber', amountCents: 25000 }],
    });
  });
});

const now = new Date(2026, 11, 20, 18, 0);

const closedForm: LiveShiftForm = {
  startDay: '2026-12-20',
  startMinutes: 8 * 60,
  startKm: 45000,
  endDay: '2026-12-20',
  endMinutes: 16 * 60 + 30,
  endKm: 45200,
};

describe('validateLiveShift', () => {
  it('turno encerrado válido', () => {
    expect(validateLiveShift(closedForm, false, now)).toEqual({});
  });

  it('turno em andamento só olha início e km inicial', () => {
    expect(validateLiveShift({ ...closedForm, endDay: null, endMinutes: null, endKm: null }, true, now)).toEqual({});
    expect(validateLiveShift({ ...closedForm, startKm: null }, true, now).startKm).toBe('Informe o km do painel.');
  });

  it('início obrigatório e não no futuro', () => {
    expect(validateLiveShift({ ...closedForm, startMinutes: null }, false, now).startTime).toBe(
      'Informe a hora de início.',
    );
    expect(validateLiveShift({ ...closedForm, startDay: null }, false, now).startTime).toBe('Escolha o dia.');
    expect(validateLiveShift({ ...closedForm, startMinutes: 19 * 60 }, true, now).startTime).toBe(
      'O início não pode ser depois de agora.',
    );
  });

  it('fim depois do início e não no futuro', () => {
    expect(validateLiveShift({ ...closedForm, endMinutes: 8 * 60 }, false, now).endTime).toBe(
      'O fim precisa ser depois do início (08:00).',
    );
    expect(validateLiveShift({ ...closedForm, endMinutes: 18 * 60 + 1 }, false, now).endTime).toBe(
      'O fim não pode ser depois de agora.',
    );
    expect(validateLiveShift({ ...closedForm, endMinutes: null }, false, now).endTime).toBe(
      'Informe a hora em que você parou.',
    );
  });

  it('turno que passa da meia-noite', () => {
    const overnight = { ...closedForm, startDay: '2026-12-19', startMinutes: 22 * 60, endMinutes: 2 * 60 };
    expect(validateLiveShift(overnight, false, now)).toEqual({});
  });

  it('km final obrigatório e não menor que o inicial', () => {
    expect(validateLiveShift({ ...closedForm, endKm: 44999 }, false, now).endKm).toBe(
      'O km final não pode ser menor que o inicial (45000 km).',
    );
    expect(validateLiveShift({ ...closedForm, endKm: null }, false, now).endKm).toBe('Informe o km do painel.');
    expect(validateLiveShift({ ...closedForm, endKm: 45000 }, false, now)).toEqual({});
  });
});

describe('endDayOptions', () => {
  it('dia do início e o seguinte, sem passar de hoje', () => {
    expect(endDayOptions('2026-12-18', '2026-12-18', '2026-12-20')).toEqual(['2026-12-18', '2026-12-19']);
    expect(endDayOptions('2026-12-20', '2026-12-20', '2026-12-20')).toEqual(['2026-12-20']);
  });

  it('mantém o fim gravado mais distante e descarta dias antes do início', () => {
    expect(endDayOptions('2026-12-15', '2026-12-18', '2026-12-20')).toEqual([
      '2026-12-15',
      '2026-12-16',
      '2026-12-18',
    ]);
    expect(endDayOptions('2026-12-17', '2026-12-16', '2026-12-20')).toEqual(['2026-12-17', '2026-12-18']);
  });
});

describe('buildOpenUpdate', () => {
  it('início e km inicial', () => {
    expect(buildOpenUpdate(closedForm)).toEqual({ startedAt: new Date(2026, 11, 20, 8, 0), startKm: 45000 });
  });
});

describe('buildClosedLiveUpdate', () => {
  it('custo recalculado com o snapshot pelos km do painel', () => {
    expect(
      buildClosedLiveUpdate({
        shift: snapshot,
        form: closedForm,
        platforms: ['uber', 'ifood'],
        amounts: { uber: 30000, ifood: 4000 },
      }),
    ).toEqual({
      startedAt: new Date(2026, 11, 20, 8, 0),
      endedAt: new Date(2026, 11, 20, 16, 30),
      startKm: 45000,
      endKm: 45200,
      fuelCostCents: 12000,
      earnings: [
        { platform: 'uber', amountCents: 30000 },
        { platform: 'ifood', amountCents: 4000 },
      ],
    });
  });

  it('recusa formulário incompleto', () => {
    expect(() =>
      buildClosedLiveUpdate({ shift: snapshot, form: { ...closedForm, endKm: null }, platforms: [], amounts: {} }),
    ).toThrow();
  });
});

describe('liveShiftFormFrom', () => {
  it('separa dia e hora no fuso do aparelho', () => {
    expect(
      liveShiftFormFrom({
        startedAt: '2026-12-19T22:15:40-03:00',
        endedAt: '2026-12-20T02:05:00-03:00',
        startKm: 100,
        endKm: 180,
      }),
    ).toEqual({
      startDay: '2026-12-19',
      startMinutes: 22 * 60 + 15,
      startKm: 100,
      endDay: '2026-12-20',
      endMinutes: 2 * 60 + 5,
      endKm: 180,
    });
  });

  it('turno em andamento fica sem fim', () => {
    const form = liveShiftFormFrom({ startedAt: '2026-12-20T08:00:00-03:00', endedAt: null, startKm: 1, endKm: null });
    expect(form.endDay).toBeNull();
    expect(form.endMinutes).toBeNull();
  });
});

describe('edição preserva o horário gravado', () => {
  const later = new Date(2026, 11, 21, 18, 0);
  const build = (saved: { startedAt: string; endedAt: string }, change: Partial<LiveShiftForm> = {}) => {
    const shift = { ...snapshot, ...saved };
    const form = { ...liveShiftFormFrom({ ...saved, startKm: 1, endKm: 2 }), ...change };
    return {
      errors: validateLiveShift(form, false, later, shift),
      input: buildClosedLiveUpdate({ shift, form, platforms: [], amounts: {} }),
    };
  };

  it('sem mexer na hora, os segundos continuam', () => {
    const saved = { startedAt: '2026-12-20T10:00:50-03:00', endedAt: '2026-12-20T18:00:10-03:00' };
    expect(build(saved).input).toMatchObject(saved);
  });

  it('turno de menos de um minuto continua editável', () => {
    const saved = { startedAt: '2026-12-20T10:00:10-03:00', endedAt: '2026-12-20T10:00:10-03:00' };
    expect(build(saved).errors).toEqual({});
    // Mas um fim novo ainda precisa ser depois do início.
    expect(build(saved, { endMinutes: 9 * 60 }).errors.endTime).toBeDefined();
  });

  // O aparelho dos testes está em -03:00; o turno foi feito em -02:00.
  it('turno de outro fuso fica no dia e na hora de lá (RG3)', () => {
    const saved = { startedAt: '2026-12-20T00:30:00-02:00', endedAt: '2026-12-20T06:00:00-02:00' };
    expect(liveShiftFormFrom({ ...saved, startKm: 1, endKm: 2 })).toMatchObject({
      startDay: '2026-12-20',
      startMinutes: 30,
    });
    expect(build(saved).input).toMatchObject(saved);
    expect(build(saved, { endMinutes: 6 * 60 + 30 }).input).toMatchObject({
      startedAt: saved.startedAt,
      endedAt: '2026-12-20T06:30:00-02:00',
    });
  });
});
