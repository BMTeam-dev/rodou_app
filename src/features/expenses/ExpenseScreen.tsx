import { ExpenseProps } from '../../navigation/props';
import { EmptyState } from '../../shared/components/EmptyState';
import { Screen } from './styles';

// T8 / F4 (docs/03 e 05): valor, categoria, descrição e data.
// Implementada na tarefa 23.
function ExpenseScreen(_props: ExpenseProps) {
  return (
    <Screen>
      <EmptyState icon="receipt-text-outline" title="Despesa" description="Em construção." />
    </Screen>
  );
}

export default ExpenseScreen;
