import type { ChipOption } from '../../shared/components/ChipSelector';
import { EXPENSE_CATEGORIES, type ExpenseCategory } from '../../services/database/models';

const OPTIONS: Record<ExpenseCategory, Omit<ChipOption<ExpenseCategory>, 'value'>> = {
  alimentacao: { label: 'Alimentação', icon: 'silverware-fork-knife' },
  lavagem: { label: 'Lavagem', icon: 'car-wash' },
  manutencao: { label: 'Manutenção', icon: 'wrench' },
  pedagio: { label: 'Pedágio', icon: 'boom-gate' },
  estacionamento: { label: 'Estacionamento', icon: 'parking' },
  outros: { label: 'Outros', icon: 'dots-horizontal' },
};

// Opções do SeletorCategoria da tela de despesa (F4, T8), na ordem de docs/03.
export const EXPENSE_CATEGORY_OPTIONS: ChipOption<ExpenseCategory>[] = EXPENSE_CATEGORIES.map(value => ({
  value,
  ...OPTIONS[value],
}));

export function expenseCategoryLabel(category: ExpenseCategory): string {
  return OPTIONS[category].label;
}
