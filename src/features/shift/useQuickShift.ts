import { useEffect, useMemo, useState } from 'react';
import { analyticsService } from '../../services/analytics/analytics.service';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { getRepositories } from '../../services/database/database.service';
import { RecordError } from '../../services/database/errors';
import type { AppConfig, Platform } from '../../services/database/models';
import { today } from '../../shared/calendar';
import type { LocalDate } from '../../shared/localDateTime';
import type { Cents } from '../../shared/money';
import {
  buildQuickInput,
  quickDurationMinutes,
  recentDays,
  validateQuickShift,
  type QuickShiftErrors,
} from './shiftRules';

export const OTHER_DAY = 'outro';
export type DayChoice = LocalDate | typeof OTHER_DAY;

type LoadState = { status: 'loading' } | { status: 'ready'; config: AppConfig } | { status: 'failed' };

const GENERIC_ERROR = 'Não foi possível salvar. Tente de novo.';

export function useQuickShift(onSaved: () => void) {
  // "Hoje" fixado ao abrir a tela, para os botões não mudarem se a meia-noite
  // passar com a tela aberta.
  const todayDate = useMemo(() => today(), []);
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [dayChoice, setDayChoice] = useState<DayChoice>(todayDate);
  const [otherDate, setOtherDate] = useState<LocalDate | null>(null);
  const [hours, setHours] = useState<number | null>(null);
  const [minutes, setMinutes] = useState<number | null>(null);
  const [kmDriven, setKmDriven] = useState<number | null>(null);
  const [amounts, setAmounts] = useState<Partial<Record<Platform, Cents | null>>>({});
  const [errors, setErrors] = useState<QuickShiftErrors>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getRepositories()
      .then(({ config }) => config.get())
      .then(appConfig => {
        if (!appConfig) {
          throw new Error('Configuração ausente no registro rápido');
        }
        if (active) {
          setLoad({ status: 'ready', config: appConfig });
        }
      })
      .catch(loadError => {
        crashReportingService.recordError(loadError, 'quick_shift_load');
        if (active) {
          setLoad({ status: 'failed' });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const clearError = (field: keyof QuickShiftErrors) =>
    setErrors(current => ({ ...current, [field]: undefined }));

  const save = async () => {
    if (load.status !== 'ready') {
      return;
    }
    const form = {
      date: dayChoice === OTHER_DAY ? otherDate : dayChoice,
      hours,
      minutes,
      kmDriven,
    };
    const formErrors = validateQuickShift(form, todayDate);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0 || !form.date || form.kmDriven === null) {
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      const input = buildQuickInput({
        date: form.date,
        durationMinutes: quickDurationMinutes(form),
        kmDriven: form.kmDriven,
        config: load.config,
        amounts,
      });
      const { shifts } = await getRepositories();
      await shifts.createQuick(input);
      analyticsService.logQuickShift({ platforms_count: input.earnings.length });
      onSaved();
    } catch (saveFailure) {
      setSaving(false);
      if (saveFailure instanceof RecordError) {
        setSaveError(saveFailure.message);
        return;
      }
      crashReportingService.recordError(saveFailure, 'quick_shift_save');
      setSaveError(GENERIC_ERROR);
    }
  };

  return {
    load,
    todayDate,
    dayOptions: recentDays(todayDate),
    dayChoice,
    changeDayChoice: (choice: DayChoice) => {
      setDayChoice(choice);
      clearError('date');
    },
    changeOtherDate: (date: LocalDate | null) => {
      setOtherDate(date);
      clearError('date');
    },
    hours,
    changeHours: (value: number | null) => {
      setHours(value);
      clearError('duration');
    },
    minutes,
    changeMinutes: (value: number | null) => {
      setMinutes(value);
      clearError('duration');
    },
    kmDriven,
    changeKmDriven: (value: number | null) => {
      setKmDriven(value);
      clearError('kmDriven');
    },
    amounts,
    changeAmount: (platform: Platform, cents: Cents | null) =>
      setAmounts(current => ({ ...current, [platform]: cents })),
    errors,
    save,
    saving,
    saveError,
  };
}
