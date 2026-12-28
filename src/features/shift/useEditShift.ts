import { useEffect, useMemo, useState } from 'react';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { getRepositories } from '../../services/database/database.service';
import { RecordError } from '../../services/database/errors';
import type { Platform, Shift } from '../../services/database/models';
import { today } from '../../shared/calendar';
import type { LocalDate } from '../../shared/localDateTime';
import { SAVE_ERROR_MESSAGE } from '../../shared/messages';
import type { Cents } from '../../shared/money';
import { useRecordRemoval } from '../records/useRecordRemoval';
import {
  amountsFromEarnings,
  buildClosedLiveUpdate,
  buildOpenUpdate,
  editablePlatforms,
  endDayOptions,
  liveShiftFormFrom,
  validateLiveShift,
  type LiveShiftErrors,
  type LiveShiftForm,
} from './shiftEditRules';

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; shift: Shift; isOpen: boolean; platforms: Platform[]; savedForm: LiveShiftForm }
  | { status: 'notFound' }
  | { status: 'failed' };

const EMPTY_FORM: LiveShiftForm = {
  startDay: null,
  startMinutes: null,
  startKm: null,
  endDay: null,
  endMinutes: null,
  endKm: null,
};

// Edição de um turno ao vivo (RG5). Em andamento: só início e km inicial
// (o fim é do "Encerrar turno"). Encerrado: início, fim, km e valores, com o
// custo recalculado pelo snapshot do turno (F2.3).
export function useEditShift(shiftId: string, onDone: () => void) {
  // "Hoje" fixado ao abrir a tela (ver DayPicker).
  const todayDate = useMemo(() => today(), []);
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [form, setForm] = useState<LiveShiftForm>(EMPTY_FORM);
  const [amounts, setAmounts] = useState<Partial<Record<Platform, Cents | null>>>({});
  const [errors, setErrors] = useState<LiveShiftErrors>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { config, shifts } = await getRepositories();
        const [appConfig, shift] = await Promise.all([config.get(), shifts.getById(shiftId)]);
        if (!appConfig) {
          throw new Error('Configuração ausente ao editar turno');
        }
        if (shift.entryType !== 'ao_vivo') {
          throw new Error('Registro rápido aberto na edição de turno ao vivo');
        }
        if (!active) {
          return;
        }
        const savedForm = liveShiftFormFrom(shift);
        setForm(savedForm);
        setAmounts(amountsFromEarnings(shift.earnings));
        setLoad({
          status: 'ready',
          shift,
          isOpen: shift.endedAt === null,
          platforms: editablePlatforms(appConfig.platforms, shift.earnings),
          savedForm,
        });
      } catch (loadError) {
        if (!active) {
          return;
        }
        if (loadError instanceof RecordError && loadError.code === 'NOT_FOUND') {
          setLoad({ status: 'notFound' });
          return;
        }
        crashReportingService.recordError(loadError, 'edit_shift_load');
        setLoad({ status: 'failed' });
      }
    })();
    return () => {
      active = false;
    };
  }, [shiftId]);

  const removal = useRecordRemoval(
    async () => {
      const { shifts } = await getRepositories();
      await shifts.remove(shiftId);
    },
    onDone,
    'edit_shift_remove',
  );

  const ready = load.status === 'ready' ? load : null;
  // Enquanto a data do início está sendo digitada ("Outro dia"), as opções
  // de fim seguem o início gravado em vez de sumir.
  const optionsStartDay = form.startDay ?? ready?.savedForm.startDay ?? null;
  const dayOptions =
    ready && optionsStartDay ? endDayOptions(optionsStartDay, ready.savedForm.endDay, todayDate) : [];

  const change = (fields: Partial<LiveShiftForm>, clear: Array<keyof LiveShiftErrors>) => {
    setForm(current => ({ ...current, ...fields }));
    setErrors(current => ({ ...current, ...Object.fromEntries(clear.map(field => [field, undefined])) }));
  };

  // Ao mudar o dia do início, um fim que ficou fora das opções (antes do
  // início ou longe demais) volta para o próprio dia do início.
  const changeStartDay = (startDay: LocalDate | null) => {
    setForm(current => {
      if (!startDay || !current.endDay || !ready) {
        return { ...current, startDay };
      }
      const options = endDayOptions(startDay, ready.savedForm.endDay, todayDate);
      return { ...current, startDay, endDay: options.includes(current.endDay) ? current.endDay : startDay };
    });
    setErrors(current => ({ ...current, startTime: undefined, endTime: undefined }));
  };

  const save = async () => {
    if (!ready || saving) {
      return;
    }
    const formErrors = validateLiveShift(form, ready.isOpen, new Date(), ready.shift);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) {
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      const { shifts } = await getRepositories();
      if (ready.isOpen) {
        await shifts.updateOpen(shiftId, buildOpenUpdate(form, ready.shift));
      } else {
        await shifts.updateClosedLive(
          shiftId,
          buildClosedLiveUpdate({ shift: ready.shift, form, platforms: ready.platforms, amounts }),
        );
      }
      // Sem evento: docs/07 só conta registros novos.
      onDone();
    } catch (saveFailure) {
      setSaving(false);
      if (saveFailure instanceof RecordError) {
        if (saveFailure.code === 'END_KM_BELOW_START') {
          setErrors(current => ({ ...current, endKm: saveFailure.message }));
        } else if (saveFailure.code === 'END_BEFORE_START') {
          setErrors(current => ({ ...current, endTime: saveFailure.message }));
        } else if (saveFailure.code === 'NOT_FOUND') {
          setLoad({ status: 'notFound' });
        } else {
          // SHIFT_NOT_OPEN / SHIFT_STILL_OPEN: o turno foi encerrado (ou
          // reaberto) por outra tela enquanto esta estava aberta.
          setSaveError(saveFailure.message);
        }
        return;
      }
      crashReportingService.recordError(saveFailure, 'edit_shift_save');
      setSaveError(SAVE_ERROR_MESSAGE);
    }
  };

  return {
    load,
    todayDate,
    form,
    changeStartDay,
    changeStartMinutes: (startMinutes: number | null) => change({ startMinutes }, ['startTime', 'endTime']),
    changeStartKm: (startKm: number | null) => change({ startKm }, ['startKm', 'endKm']),
    endDayOptions: dayOptions,
    changeEndDay: (endDay: LocalDate) => change({ endDay }, ['endTime']),
    changeEndMinutes: (endMinutes: number | null) => change({ endMinutes }, ['endTime']),
    changeEndKm: (endKm: number | null) => change({ endKm }, ['endKm']),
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
