import { useEffect, useMemo, useState } from 'react';
import { analyticsService } from '../../services/analytics/analytics.service';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { getRepositories } from '../../services/database/database.service';
import { RecordError } from '../../services/database/errors';
import type { FuelType } from '../../services/database/models';
import { today } from '../../shared/calendar';
import type { LocalDate } from '../../shared/localDateTime';
import { SAVE_ERROR_MESSAGE } from '../../shared/messages';
import type { Cents } from '../../shared/money';
import type { NumberInput } from '../../shared/numberInput';
import { fuelUnit } from '../onboarding/onboardingRules';
import { useRecordRemoval } from '../records/useRecordRemoval';
import {
  buildRefuel,
  refuelFormFrom,
  refuelSavedMessage,
  validateRefuel,
  type RefuelErrors,
} from './refuelRules';

type ScreenState =
  | { status: 'loading' }
  | { status: 'ready'; fuelType: FuelType }
  | { status: 'saved'; message: string }
  | { status: 'notFound' }
  | { status: 'failed' };

// Sem `refuelId`: abastecimento novo, que atualiza o preço (F3). Com ele:
// edição e exclusão (RG5), que não mexem no preço (C12).
export function useRefuel(refuelId: string | undefined, onEdited: () => void) {
  // "Hoje" fixado ao abrir a tela (ver DayPicker).
  const todayDate = useMemo(() => today(), []);
  const [state, setState] = useState<ScreenState>({ status: 'loading' });
  const [date, setDate] = useState<LocalDate | null>(todayDate);
  const [amountCents, setAmountCents] = useState<Cents | null>(null);
  const [quantityHundredths, setQuantityHundredths] = useState<number | null>(null);
  const [odometerKm, setOdometerKm] = useState<NumberInput>(null);
  const [errors, setErrors] = useState<RefuelErrors>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { config, refuels } = await getRepositories();
        const [appConfig, refuel] = await Promise.all([
          config.get(),
          refuelId ? refuels.getById(refuelId) : Promise.resolve(null),
        ]);
        if (!appConfig) {
          throw new Error('Configuração ausente no abastecimento');
        }
        if (!active) {
          return;
        }
        if (refuel) {
          const form = refuelFormFrom(refuel);
          setDate(form.date);
          setAmountCents(form.amountCents);
          setQuantityHundredths(form.quantityHundredths);
          setOdometerKm(form.odometerKm);
        }
        setState({ status: 'ready', fuelType: appConfig.fuelType });
      } catch (loadError) {
        if (!active) {
          return;
        }
        if (loadError instanceof RecordError && loadError.code === 'NOT_FOUND') {
          setState({ status: 'notFound' });
          return;
        }
        crashReportingService.recordError(loadError, 'refuel_load');
        setState({ status: 'failed' });
      }
    })();
    return () => {
      active = false;
    };
  }, [refuelId]);

  const removal = useRecordRemoval(
    async () => {
      if (refuelId) {
        const { refuels } = await getRepositories();
        await refuels.remove(refuelId);
      }
    },
    onEdited,
    'refuel_remove',
  );

  const unit = fuelUnit(state.status === 'ready' ? state.fuelType : null);

  const clearError = (field: keyof RefuelErrors) =>
    setErrors(current => ({ ...current, [field]: undefined }));

  const save = async () => {
    if (state.status !== 'ready' || saving) {
      return;
    }
    const form = { date, amountCents, quantityHundredths, odometerKm };
    const formErrors = validateRefuel(form, todayDate, unit);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) {
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      const { input, fuelPriceCents } = buildRefuel(form);
      const { refuels } = await getRepositories();
      if (refuelId) {
        // C12: corrigir um abastecimento não troca o preço da configuração.
        // Sem evento: docs/07 só conta registros novos.
        await refuels.update(refuelId, input);
        onEdited();
        return;
      }
      const { priceUpdated } = await refuels.createUpdatingFuelPrice(input, fuelPriceCents);
      analyticsService.logRefuelRegistered();
      setState({ status: 'saved', message: refuelSavedMessage(fuelPriceCents, priceUpdated) });
    } catch (saveFailure) {
      setSaving(false);
      if (saveFailure instanceof RecordError) {
        setSaveError(saveFailure.message);
        return;
      }
      crashReportingService.recordError(saveFailure, 'refuel_save');
      setSaveError(SAVE_ERROR_MESSAGE);
    }
  };

  return {
    state,
    editing: !!refuelId,
    todayDate,
    unit,
    date,
    amountCents,
    changeAmount: (value: Cents | null) => {
      setAmountCents(value);
      clearError('amountCents');
    },
    quantityHundredths,
    changeQuantity: (value: number | null) => {
      setQuantityHundredths(value);
      clearError('quantityHundredths');
    },
    odometerKm,
    changeOdometer: (value: NumberInput) => {
      setOdometerKm(value);
      clearError('odometerKm');
    },
    changeDate: (value: LocalDate | null) => {
      setDate(value);
      clearError('date');
    },
    errors,
    save,
    saving,
    saveError,
    ...removal,
  };
}
