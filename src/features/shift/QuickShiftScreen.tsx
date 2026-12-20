import { QuickShiftProps } from '../../navigation/props';
import { EmptyState } from '../../shared/components/EmptyState';
import { Screen } from './styles';

// T6 / F2.2 (docs/03 e 05): data, duração, km e valor por plataforma de um
// turno que já terminou. Implementada na tarefa 21.
function QuickShiftScreen(_props: QuickShiftProps) {
  return (
    <Screen>
      <EmptyState icon="clock-check-outline" title="Turno já encerrado" description="Em construção." />
    </Screen>
  );
}

export default QuickShiftScreen;
