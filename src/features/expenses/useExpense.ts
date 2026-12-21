import { useMemo, useState } from 'react';
import { analyticsService } from '../../services/analytics/analytics.service';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { getRepositories } from '../../services/database/database.service';
import { RecordError } from '../../services/database/errors';
import type { ExpenseCategory } from '../../services/database/models';
import { today } from '../../shared/calendar';
import type { LocalDate } from '../../shared/localDateTime';
import type { Cents } from '../../shared/money';
import { buildExpense, validateExpense, type ExpenseErrors } from './expenseRules';

const GENERIC_ERROR = 'Não foi possível salvar. Tente de novo.';

export function useExpense(onSaved: () => void) {
  // "Hoje" fixado ao abrir a tela (ver DayPicker).
  const todayDate = useMemo(() => today(), []);
  const [date, setDate] = useState<LocalDate | null>(todayDate);
  const [amountCents, setAmountCents] = useState<Cents | null>(null);
  const [category, setCategory] = useState<ExpenseCategory | null>(null);
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<ExpenseErrors>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const clearError = (field: keyof ExpenseErrors) =>
    setErrors(current => ({ ...current, [field]: undefined }));

  const save = async () => {
    if (saving) {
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
      await expenses.create(input);
      // Só a categoria: nunca o valor nem a descrição (docs/07).
      analyticsService.logExpenseRegistered({ category: input.category });
      onSaved();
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
    todayDate,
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
  };
}
