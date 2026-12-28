import { useEffect, useMemo, useState } from 'react';
import { analyticsService } from '../../services/analytics/analytics.service';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { getRepositories } from '../../services/database/database.service';
import { RecordError } from '../../services/database/errors';
import type { AppConfig, Platform, Shift } from '../../services/database/models';
import { today } from '../../shared/calendar';
import type { LocalDate } from '../../shared/localDateTime';
import { SAVE_ERROR_MESSAGE } from '../../shared/messages';
import type { Cents } from '../../shared/money';
import type { NumberInput } from '../../shared/numberInput';
import {
  buildQuickInput,
  quickDurationMinutes,
  validateQuickShift,
  type QuickShiftErrors,
} from './shiftRules';
import { amountsFromEarnings, buildQuickUpdate, editablePlatforms, splitDuration } from './shiftEditRules';
import { useRecordRemoval } from '../records/useRecordRemoval';

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; config: AppConfig; shift: Shift | null; platforms: Platform[] }
  | { status: 'notFound' }
  | { status: 'failed' };

// Sem `shiftId`: registro novo. Com ele: edição e exclusão de um registro
// rápido (RG5), com o custo recalculado pelo snapshot do turno (F2.3).
export function useQuickShift(shiftId: string | undefined, onSaved: () => void) {
  // "Hoje" fixado ao abrir a tela, para os botões não mudarem se a meia-noite
  // passar com a tela aberta.
  const todayDate = useMemo(() => today(), []);
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [date, setDate] = useState<LocalDate | null>(todayDate);
  const [hours, setHours] = useState<NumberInput>(null);
  const [minutes, setMinutes] = useState<NumberInput>(null);
  const [kmDriven, setKmDriven] = useState<number | null>(null);
  const [amounts, setAmounts] = useState<Partial<Record<Platform, Cents | null>>>({});
  const [errors, setErrors] = useState<QuickShiftErrors>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { config, shifts } = await getRepositories();
        const [appConfig, shift] = await Promise.all([
          config.get(),
          shiftId ? shifts.getById(shiftId) : Promise.resolve(null),
        ]);
        if (!appConfig) {
          throw new Error('Configuração ausente no registro rápido');
        }
        if (shift && (shift.entryType !== 'rapido' || shift.durationMinutes === null)) {
          throw new Error('Turno ao vivo aberto na tela de registro rápido');
        }
        if (!active) {
          return;
        }
        if (shift?.durationMinutes != null) {
          const duration = splitDuration(shift.durationMinutes);
          setDate(shift.date);
          setHours(duration.hours);
          setMinutes(duration.minutes);
          setKmDriven(shift.kmDriven);
          setAmounts(amountsFromEarnings(shift.earnings));
        }
        setLoad({
          status: 'ready',
          config: appConfig,
          shift,
          platforms: shift ? editablePlatforms(appConfig.platforms, shift.earnings) : appConfig.platforms,
        });
      } catch (loadError) {
        if (!active) {
          return;
        }
        if (loadError instanceof RecordError && loadError.code === 'NOT_FOUND') {
          setLoad({ status: 'notFound' });
          return;
        }
        crashReportingService.recordError(loadError, 'quick_shift_load');
        setLoad({ status: 'failed' });
      }
    })();
    return () => {
      active = false;
    };
  }, [shiftId]);

  const removal = useRecordRemoval(
    async () => {
      if (shiftId) {
        const { shifts } = await getRepositories();
        await shifts.remove(shiftId);
      }
    },
    onSaved,
    'quick_shift_remove',
  );

  const clearError = (field: keyof QuickShiftErrors) =>
    setErrors(current => ({ ...current, [field]: undefined }));

  const save = async () => {
    if (load.status !== 'ready' || saving) {
      return;
    }
    const form = {
      date,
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
      const { shifts } = await getRepositories();
      if (load.shift) {
        // Sem evento: docs/07 só conta registros novos.
        await shifts.updateQuick(
          load.shift.id,
          buildQuickUpdate({
            shift: load.shift,
            date: form.date,
            durationMinutes: quickDurationMinutes(form),
            kmDriven: form.kmDriven,
            platforms: load.platforms,
            amounts,
          }),
        );
      } else {
        const input = buildQuickInput({
          date: form.date,
          durationMinutes: quickDurationMinutes(form),
          kmDriven: form.kmDriven,
          config: load.config,
          amounts,
        });
        await shifts.createQuick(input);
        analyticsService.logQuickShift({ platforms_count: input.earnings.length });
      }
      onSaved();
    } catch (saveFailure) {
      setSaving(false);
      if (saveFailure instanceof RecordError) {
        setSaveError(saveFailure.message);
        return;
      }
      crashReportingService.recordError(saveFailure, 'quick_shift_save');
      setSaveError(SAVE_ERROR_MESSAGE);
    }
  };

  return {
    load,
    editing: !!shiftId,
    todayDate,
    date,
    changeDate: (value: LocalDate | null) => {
      setDate(value);
      clearError('date');
    },
    hours,
    changeHours: (value: NumberInput) => {
      setHours(value);
      clearError('duration');
    },
    minutes,
    changeMinutes: (value: NumberInput) => {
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
    ...removal,
  };
}
