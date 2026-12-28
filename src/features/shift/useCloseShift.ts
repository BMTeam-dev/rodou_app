import { useEffect, useState } from 'react';
import { analyticsService } from '../../services/analytics/analytics.service';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { getRepositories } from '../../services/database/database.service';
import { RecordError } from '../../services/database/errors';
import type { AppConfig, Platform, Shift } from '../../services/database/models';
import { daysIn, today } from '../../shared/calendar';
import { atLocalTime } from '../../shared/clockTime';
import type { LocalDate } from '../../shared/localDateTime';
import { SAVE_ERROR_MESSAGE } from '../../shared/messages';
import type { Cents } from '../../shared/money';
import { buildCloseInput, isLongShift, validateEndKm, validateEndTime } from './shiftRules';

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; shift: Shift & { startedAt: string; startKm: number }; config: AppConfig }
  | { status: 'noOpenShift' }
  | { status: 'failed' };

export function useCloseShift(onClosed: () => void) {
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [endKm, setEndKm] = useState<number | null>(null);
  const [amounts, setAmounts] = useState<Partial<Record<Platform, Cents | null>>>({});
  const [endKmError, setEndKmError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  // F2.1: turno de mais de 16 h pergunta se a pessoa esqueceu de encerrar e
  // deixa ajustar a hora de fim.
  const [longShiftPrompt, setLongShiftPrompt] = useState(false);
  const [adjustingEnd, setAdjustingEnd] = useState(false);
  const [endDay, setEndDay] = useState<LocalDate | null>(null);
  const [endMinutes, setEndMinutes] = useState<number | null>(null);
  const [endTimeError, setEndTimeError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { shifts, config } = await getRepositories();
        const [open, appConfig] = await Promise.all([shifts.getOpen(), config.get()]);
        if (!active) {
          return;
        }
        if (!open || open.startedAt === null || open.startKm === null) {
          setLoad({ status: 'noOpenShift' });
          return;
        }
        if (!appConfig) {
          throw new Error('Configuração ausente ao encerrar turno');
        }
        setLoad({
          status: 'ready',
          shift: { ...open, startedAt: open.startedAt, startKm: open.startKm },
          config: appConfig,
        });
      } catch (loadError) {
        crashReportingService.recordError(loadError, 'close_shift_load');
        if (active) {
          setLoad({ status: 'failed' });
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const ready = load.status === 'ready' ? load : null;
  const startedAt = ready ? new Date(ready.shift.startedAt) : null;

  const changeEndKm = (km: number | null) => {
    setEndKm(km);
    setEndKmError(null);
  };

  const changeAmount = (platform: Platform, cents: Cents | null) => {
    setAmounts(current => ({ ...current, [platform]: cents }));
  };

  const changeEndDay = (day: LocalDate) => {
    setEndDay(day);
    setEndTimeError(null);
  };

  const changeEndMinutes = (minutes: number | null) => {
    setEndMinutes(minutes);
    setEndTimeError(null);
  };

  const persist = async (endedAt: Date) => {
    if (!ready || endKm === null) {
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      const input = buildCloseInput({
        startKm: ready.shift.startKm,
        endKm,
        endedAt,
        config: ready.config,
        amounts,
      });
      const { shifts } = await getRepositories();
      await shifts.close(ready.shift.id, input);
      analyticsService.logShiftEnded({ platforms_count: input.earnings.length });
      onClosed();
    } catch (saveFailure) {
      setSaving(false);
      if (saveFailure instanceof RecordError) {
        if (saveFailure.code === 'END_KM_BELOW_START') {
          setEndKmError(saveFailure.message);
        } else if (saveFailure.code === 'END_BEFORE_START') {
          if (adjustingEnd) {
            setEndTimeError(saveFailure.message);
          } else {
            // A hora de fim foi a do aparelho, e o campo dela nem está na
            // tela: só o relógio atrasado explica um fim antes do início.
            setSaveError(`${saveFailure.message} Confira a data e a hora do celular.`);
          }
        } else if (saveFailure.code === 'SHIFT_NOT_OPEN' || saveFailure.code === 'NOT_FOUND') {
          setLoad({ status: 'noOpenShift' });
        } else {
          setSaveError(saveFailure.message);
        }
        return;
      }
      crashReportingService.recordError(saveFailure, 'close_shift_save');
      setSaveError(SAVE_ERROR_MESSAGE);
    }
  };

  const save = () => {
    if (!ready || !startedAt) {
      return;
    }
    const kmError = validateEndKm(endKm, ready.shift.startKm);
    setEndKmError(kmError);

    const now = new Date();
    if (adjustingEnd) {
      const endedAt = endDay && endMinutes !== null ? atLocalTime(endDay, endMinutes) : null;
      const timeError = validateEndTime(startedAt, endedAt, now);
      setEndTimeError(timeError);
      if (!kmError && !timeError && endedAt) {
        persist(endedAt);
      }
      return;
    }
    if (kmError) {
      return;
    }
    // A hora de fim é a do toque em "Salvar" (F2.1).
    if (isLongShift(startedAt, now)) {
      setLongShiftPrompt(true);
      return;
    }
    persist(now);
  };

  const closeNow = () => {
    setLongShiftPrompt(false);
    persist(new Date());
  };

  const adjustEnd = () => {
    setLongShiftPrompt(false);
    setAdjustingEnd(true);
    setEndDay(ready?.shift.date ?? null);
  };

  return {
    load,
    startedAt,
    endKm,
    changeEndKm,
    endKmError,
    amounts,
    changeAmount,
    save,
    saving,
    saveError,
    longShiftPrompt,
    dismissLongShiftPrompt: () => setLongShiftPrompt(false),
    closeNow,
    adjustEnd,
    adjustingEnd,
    endDayOptions: ready ? daysIn({ from: ready.shift.date, to: today() }) : [],
    endDay,
    changeEndDay,
    changeEndMinutes,
    endTimeError,
  };
}
