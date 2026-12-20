import { useEffect, useMemo, useState } from 'react';
import { analyticsService } from '../../services/analytics/analytics.service';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { getRepositories } from '../../services/database/database.service';
import { RecordError } from '../../services/database/errors';
import type { FuelType } from '../../services/database/models';
import { today } from '../../shared/calendar';
import type { LocalDate } from '../../shared/localDateTime';
import type { Cents } from '../../shared/money';
import { fuelUnit } from '../onboarding/onboardingRules';
import { buildRefuel, priceUpdatedMessage, validateRefuel, type RefuelErrors } from './refuelRules';

type ScreenState =
  | { status: 'loading' }
  | { status: 'ready'; fuelType: FuelType }
  | { status: 'saved'; message: string }
  | { status: 'failed' };

const GENERIC_ERROR = 'Não foi possível salvar. Tente de novo.';

export function useRefuel() {
  // "Hoje" fixado ao abrir a tela (ver DayPicker).
  const todayDate = useMemo(() => today(), []);
  const [state, setState] = useState<ScreenState>({ status: 'loading' });
  const [date, setDate] = useState<LocalDate | null>(todayDate);
  const [amountCents, setAmountCents] = useState<Cents | null>(null);
  const [quantityHundredths, setQuantityHundredths] = useState<number | null>(null);
  const [odometerKm, setOdometerKm] = useState<number | null>(null);
  const [errors, setErrors] = useState<RefuelErrors>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getRepositories()
      .then(({ config }) => config.get())
      .then(appConfig => {
        if (!appConfig) {
          throw new Error('Configuração ausente no abastecimento');
        }
        if (active) {
          setState({ status: 'ready', fuelType: appConfig.fuelType });
        }
      })
      .catch(loadError => {
        crashReportingService.recordError(loadError, 'refuel_load');
        if (active) {
          setState({ status: 'failed' });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const unit = fuelUnit(state.status === 'ready' ? state.fuelType : null);

  const clearError = (field: keyof RefuelErrors) =>
    setErrors(current => ({ ...current, [field]: undefined }));

  const save = async () => {
    if (state.status !== 'ready') {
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
      await refuels.createUpdatingFuelPrice(input, fuelPriceCents);
      analyticsService.logRefuelRegistered();
      setState({ status: 'saved', message: priceUpdatedMessage(fuelPriceCents) });
    } catch (saveFailure) {
      setSaving(false);
      if (saveFailure instanceof RecordError) {
        setSaveError(saveFailure.message);
        return;
      }
      crashReportingService.recordError(saveFailure, 'refuel_save');
      setSaveError(GENERIC_ERROR);
    }
  };

  return {
    state,
    todayDate,
    unit,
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
    changeOdometer: setOdometerKm,
    changeDate: (value: LocalDate | null) => {
      setDate(value);
      clearError('date');
    },
    errors,
    save,
    saving,
    saveError,
  };
}
