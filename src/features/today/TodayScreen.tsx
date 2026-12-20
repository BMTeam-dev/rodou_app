import { TodayProps } from '../../navigation/props';
import { EmptyState } from '../../shared/components/EmptyState';
import { AddRecordButton } from '../records/AddRecordButton';
import { Screen } from './styles';

// T3 (docs/05): card de lucro, indicadores e o botão iniciar/encerrar turno.
function TodayScreen(_props: TodayProps) {
  return (
    <Screen>
      <EmptyState icon="speedometer" title="Lucro de hoje" description="Em construção." />
      <AddRecordButton />
    </Screen>
  );
}

export default TodayScreen;
