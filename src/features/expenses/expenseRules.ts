import type { Expense, ExpenseCategory, ExpenseInput } from '../../services/database/models';
import { characterCount } from '../../services/database/validation';
import { validatePastDate } from '../../shared/dayChoice';
import type { LocalDate } from '../../shared/localDateTime';
import type { Cents } from '../../shared/money';

// docs/06: descrição de até 100 caracteres (mesmo limite do CHECK do banco).
export const MAX_DESCRIPTION_LENGTH = 100;

export type ExpenseForm = {
  date: LocalDate | null;
  amountCents: Cents | null;
  category: ExpenseCategory | null;
  description: string;
};

export type ExpenseErrors = Partial<Record<'date' | 'amountCents' | 'category' | 'description', string>>;

export function descriptionLength(description: string): number {
  return characterCount(description.trim());
}

// F4 e docs/06: valor > 0 e categoria obrigatória; descrição opcional.
export function validateExpense(form: ExpenseForm, todayDate: LocalDate): ExpenseErrors {
  const errors: ExpenseErrors = {};
  const dateError = validatePastDate(form.date, todayDate);
  if (dateError) {
    errors.date = dateError;
  }
  if (!form.amountCents || form.amountCents <= 0) {
    errors.amountCents = 'Informe quanto você gastou.';
  }
  if (!form.category) {
    errors.category = 'Escolha a categoria.';
  }
  if (descriptionLength(form.description) > MAX_DESCRIPTION_LENGTH) {
    errors.description = `A descrição pode ter no máximo ${MAX_DESCRIPTION_LENGTH} caracteres.`;
  }
  return errors;
}

// Só chamar com o formulário já validado.
export function buildExpense(form: ExpenseForm): ExpenseInput {
  if (!form.date || !form.amountCents || !form.category) {
    throw new Error('Despesa incompleta');
  }
  const description = form.description.trim();
  return {
    date: form.date,
    amountCents: form.amountCents,
    category: form.category,
    description: description === '' ? null : description,
  };
}

// Formulário preenchido com a despesa gravada (edição, RG5).
export function expenseFormFrom(expense: Expense): ExpenseForm {
  return {
    date: expense.date,
    amountCents: expense.amountCents,
    category: expense.category,
    description: expense.description ?? '',
  };
}
