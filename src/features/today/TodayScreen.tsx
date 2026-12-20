import { useCallback, useState } from 'react';
import { StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Button } from 'react-native-paper';
import { TodayProps } from '../../navigation/props';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { getRepositories } from '../../services/database/database.service';
import type { Shift } from '../../services/database/models';
import { formatClock } from '../../shared/clockTime';
import { EmptyState } from '../../shared/components/EmptyState';
import { AddRecordButton } from '../records/AddRecordButton';
import { Screen } from './styles';

// T3 (docs/05): card de lucro, indicadores e o botão iniciar/encerrar turno.
// Por enquanto só o botão iniciar/encerrar, para as telas T4 e T5 serem
// usáveis; a tela completa (lucro, indicadores, estado vazio) é a tarefa 26.
function TodayScreen({ navigation }: TodayProps) {
  const [openShift, setOpenShift] = useState<Shift | null | undefined>(undefined);

  // Recarrega ao voltar de iniciar ou encerrar (F5: "atualiza ao voltar").
  useFocusEffect(
    useCallback(() => {
      let active = true;
      getRepositories()
        .then(({ shifts }) => shifts.getOpen())
        .then(shift => active && setOpenShift(shift))
        .catch(error => crashReportingService.recordError(error, 'today_load'));
      return () => {
        active = false;
      };
    }, []),
  );

  const since = openShift?.startedAt ? formatClock(new Date(openShift.startedAt)) : null;

  return (
    <Screen>
      <EmptyState
        icon="speedometer"
        title="Lucro de hoje"
        description={since ? `Turno em andamento desde ${since}.` : 'Em construção.'}
      >
        {openShift !== undefined && (
          <Button
            mode="contained"
            style={styles.shiftButton}
            onPress={() => navigation.navigate(openShift ? 'CloseShift' : 'StartShift')}
          >
            {openShift ? 'Encerrar turno' : 'Iniciar turno'}
          </Button>
        )}
      </EmptyState>
      <AddRecordButton />
    </Screen>
  );
}

const styles = StyleSheet.create({
  shiftButton: { marginTop: 24 },
});

export default TodayScreen;
