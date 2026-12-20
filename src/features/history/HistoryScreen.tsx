import { HistoryProps } from '../../navigation/props';
import { EmptyState } from '../../shared/components/EmptyState';
import { AddRecordButton } from '../records/AddRecordButton';
import { Screen } from './styles';

// T9 (docs/05): semana/mês, lista de dias e progresso da meta.
function HistoryScreen(_props: HistoryProps) {
  return (
    <Screen>
      <EmptyState icon="calendar-month-outline" title="Histórico" description="Em construção." />
      <AddRecordButton />
    </Screen>
  );
}

export default HistoryScreen;
