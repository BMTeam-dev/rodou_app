import { RefuelProps } from '../../navigation/props';
import { EmptyState } from '../../shared/components/EmptyState';
import { Screen } from './styles';

// T7 / F3 (docs/03 e 05): valor, quantidade, km opcional e data.
// Implementada na tarefa 22.
function RefuelScreen(_props: RefuelProps) {
  return (
    <Screen>
      <EmptyState icon="gas-station-outline" title="Abastecimento" description="Em construção." />
    </Screen>
  );
}

export default RefuelScreen;
