import { useEffect, useMemo, useState } from 'react';
import { analyticsService } from '../../services/analytics/analytics.service';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { getRepositories } from '../../services/database/database.service';
import { RecordError } from '../../services/database/errors';
import type { ExpenseCategory } from '../../services/database/models';
import { today } from '../../shared/calendar';
import type { LocalDate } from '../../shared/localDateTime';
import type { Cents } from '../../shared/money';
import { useRecordRemoval } from '../records/useRecordRemoval';
import { buildExpense, expenseFormFrom, validateExpense, type ExpenseErrors } from './expenseRules';

type LoadState = { status: 'loading' } | { status: 'ready' } | { status: 'notFound' } | { status: 'failed' };

const GENERIC_ERROR = 'Não foi possível salvar. Tente de novo.';

// Sem `expenseId`: despesa nova. Com ele: edição e exclusão (RG5).
export function useExpense(expenseId: string | undefined, onDone: () => void) {
  // "Hoje" fixado ao abrir a tela (ver DayPicker).
  const todayDate = useMemo(() => today(), []);
  const [load, setLoad] = useState<LoadState>({ status: expenseId ? 'loading' : 'ready' });
  const [date, setDate] = useState<LocalDate | null>(todayDate);
  const [amountCents, setAmountCents] = useState<Cents | null>(null);
  const [category, setCategory] = useState<ExpenseCategory | null>(null);
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<ExpenseErrors>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!expenseId) {
      return undefined;
    }
    let active = true;
    (async () => {
      try {
        const { expenses } = await getRepositories();
        const form = expenseFormFrom(await expenses.getById(expenseId));
        if (!active) {
          return;
        }
        setDate(form.date);
        setAmountCents(form.amountCents);
        setCategory(form.category);
        setDescription(form.description);
        setLoad({ status: 'ready' });
      } catch (loadError) {
        if (!active) {
          return;
        }
        if (loadError instanceof RecordError && loadError.code === 'NOT_FOUND') {
          setLoad({ status: 'notFound' });
          return;
        }
        crashReportingService.recordError(loadError, 'expense_load');
        setLoad({ status: 'failed' });
      }
    })();
    return () => {
      active = false;
    };
  }, [expenseId]);

  const removal = useRecordRemoval(
    async () => {
      if (expenseId) {
        const { expenses } = await getRepositories();
        await expenses.remove(expenseId);
      }
    },
    onDone,
    'expense_remove',
  );

  const clearError = (field: keyof ExpenseErrors) =>
    setErrors(current => ({ ...current, [field]: undefined }));

  const save = async () => {
    if (saving || load.status !== 'ready') {
      return;
    }
    const form = { date, amountCents, category, description };
    const formErrors = validateExpense(form, todayDate);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) {
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      const input = buildExpense(form);
      const { expenses } = await getRepositories();
      if (expenseId) {
        // Editar não é um registro novo: sem evento (docs/07 só conta criação).
        await expenses.update(expenseId, input);
      } else {
        await expenses.create(input);
        // Só a categoria: nunca o valor nem a descrição (docs/07).
        analyticsService.logExpenseRegistered({ category: input.category });
      }
      onDone();
    } catch (saveFailure) {
      setSaving(false);
      if (saveFailure instanceof RecordError) {
        setSaveError(saveFailure.message);
        return;
      }
      crashReportingService.recordError(saveFailure, 'expense_save');
      setSaveError(GENERIC_ERROR);
    }
  };

  return {
    load,
    editing: !!expenseId,
    todayDate,
    date,
    amountCents,
    changeAmount: (value: Cents | null) => {
      setAmountCents(value);
      clearError('amountCents');
    },
    category,
    changeCategory: (value: ExpenseCategory) => {
      setCategory(value);
      clearError('category');
    },
    description,
    changeDescription: (value: string) => {
      setDescription(value);
      clearError('description');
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
