import { refuelUnitPriceCents } from '../../domain/calculations/fuelPrice';
import type { Refuel, RefuelInput } from '../../services/database/models';
import { validatePastDate } from '../../shared/dayChoice';
import type { LocalDate } from '../../shared/localDateTime';
import { formatCents, type Cents } from '../../shared/money';
import type { NumberInput } from '../../shared/numberInput';

export type RefuelForm = {
  date: LocalDate | null;
  amountCents: Cents | null;
  quantityHundredths: number | null;
  odometerKm: NumberInput;
};

export type RefuelErrors = Partial<Record<'date' | 'amountCents' | 'quantityHundredths' | 'odometerKm', string>>;

// F3 e docs/06: valor > 0 e quantidade > 0; km opcional.
export function validateRefuel(
  form: RefuelForm,
  todayDate: LocalDate,
  unit: 'l' | 'm³',
): RefuelErrors {
  const errors: RefuelErrors = {};
  const dateError = validatePastDate(form.date, todayDate);
  if (dateError) {
    errors.date = dateError;
  }
  if (!form.amountCents || form.amountCents <= 0) {
    errors.amountCents = 'Informe quanto você pagou.';
  }
  if (!form.quantityHundredths || form.quantityHundredths <= 0) {
    errors.quantityHundredths =
      unit === 'm³' ? 'Informe quantos m³ abasteceu.' : 'Informe quantos litros abasteceu.';
  } else if (
    form.amountCents &&
    form.amountCents > 0 &&
    refuelUnitPriceCents(form.amountCents, form.quantityHundredths) <= 0
  ) {
    // Preço abaixo de meio centavo por unidade: quase certo um erro de
    // digitação, e a configuração não aceita preço zero.
    errors.quantityHundredths = 'Confira o valor e a quantidade.';
  }
  if (form.odometerKm === 'invalid') {
    errors.odometerKm = 'Confira o km do painel: só números inteiros.';
  }
  return errors;
}

// F3: preço novo = valor ÷ quantidade, gravado na configuração junto com o
// abastecimento. Só chamar com o formulário já validado.
export function buildRefuel(form: RefuelForm): { input: RefuelInput; fuelPriceCents: Cents } {
  if (!form.date || !form.amountCents || !form.quantityHundredths || form.odometerKm === 'invalid') {
    throw new Error('Abastecimento incompleto');
  }
  return {
    input: {
      date: form.date,
      amountCents: form.amountCents,
      quantityHundredths: form.quantityHundredths,
      odometerKm: form.odometerKm,
    },
    fuelPriceCents: refuelUnitPriceCents(form.amountCents, form.quantityHundredths),
  };
}

// Fluxo 4 de docs/04. Sem atualizar (C24), a tela diz por quê.
export function refuelSavedMessage(fuelPriceCents: Cents, priceUpdated: boolean): string {
  if (!priceUpdated) {
    return 'O preço do combustível continua o mesmo, porque você já informou um mais recente.';
  }
  return `Preço do combustível atualizado para ${formatCents(fuelPriceCents)}.`;
}

// Formulário preenchido com o abastecimento gravado (edição, RG5).
export function refuelFormFrom(refuel: Refuel): RefuelForm {
  return {
    date: refuel.date,
    amountCents: refuel.amountCents,
    quantityHundredths: refuel.quantityHundredths,
    odometerKm: refuel.odometerKm,
  };
}
