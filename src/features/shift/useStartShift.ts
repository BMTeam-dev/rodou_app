import { useEffect, useState } from 'react';
import { analyticsService } from '../../services/analytics/analytics.service';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { getRepositories } from '../../services/database/database.service';
import { RecordError } from '../../services/database/errors';
import type { FuelType } from '../../services/database/models';
import { SAVE_ERROR_MESSAGE } from '../../shared/messages';
import type { Cents } from '../../shared/money';
import { validateFuelPrice, validateStartKm } from './shiftRules';

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; fuelType: FuelType }
  | { status: 'alreadyOpen' } // F2.1: só um turno em andamento por vez
  | { status: 'failed' };

export function useStartShift(onStarted: () => void) {
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [startKm, setStartKm] = useState<number | null>(null);
  const [lastEndKm, setLastEndKm] = useState<number | null>(null);
  const [fuelPriceCents, setFuelPriceCents] = useState<Cents | null>(null);
  const [kmError, setKmError] = useState<string | null>(null);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { config, shifts } = await getRepositories();
        const [appConfig, open, lastKm] = await Promise.all([
          config.get(),
          shifts.getOpen(),
          shifts.getLastEndKm(),
        ]);
        if (!appConfig) {
          throw new Error('Configuração ausente ao iniciar turno');
        }
        if (!active) {
          return;
        }
        // F2.1: o km inicial vem do último km final, e a pessoa só confirma.
        setStartKm(lastKm);
        setLastEndKm(lastKm);
        // C23: o preço muda quase todo dia; vem o último e a pessoa corrige.
        setFuelPriceCents(appConfig.fuelPriceCents);
        setLoad(open ? { status: 'alreadyOpen' } : { status: 'ready', fuelType: appConfig.fuelType });
      } catch (loadError) {
        crashReportingService.recordError(loadError, 'start_shift_load');
        if (active) {
          setLoad({ status: 'failed' });
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const changeStartKm = (km: number | null) => {
    setStartKm(km);
    setKmError(null);
  };

  const changeFuelPrice = (cents: Cents | null) => {
    setFuelPriceCents(cents);
    setPriceError(null);
  };

  const start = async () => {
    setKmError(validateStartKm(startKm));
    setPriceError(validateFuelPrice(fuelPriceCents));
    if (startKm === null || !fuelPriceCents) {
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      const { shifts } = await getRepositories();
      // A hora de início é a do toque em "Começar" (F2.1).
      await shifts.start({ startedAt: new Date(), startKm, fuelPriceCents });
      analyticsService.logShiftStarted();
      onStarted();
    } catch (startError) {
      setSaving(false);
      if (startError instanceof RecordError) {
        if (startError.code === 'SHIFT_ALREADY_OPEN') {
          setLoad({ status: 'alreadyOpen' });
        } else {
          setSaveError(startError.message);
        }
        return;
      }
      crashReportingService.recordError(startError, 'start_shift_save');
      setSaveError(SAVE_ERROR_MESSAGE);
    }
  };

  // Só enquanto o campo mostra o km do último turno: no primeiro turno, ou
  // com o km corrigido, a tela não pode dizer que ele veio de lá.
  const kmFromLastShift = lastEndKm !== null && startKm === lastEndKm;

  return {
    load,
    startKm,
    kmFromLastShift,
    changeStartKm,
    kmError,
    fuelPriceCents,
    changeFuelPrice,
    priceError,
    saveError,
    saving,
    start,
  };
}
