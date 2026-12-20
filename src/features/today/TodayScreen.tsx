import { StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';
import { TodayProps } from '../../navigation/props';
import { EmptyState } from '../../shared/components/EmptyState';
import { AddRecordButton } from '../records/AddRecordButton';
import { Screen } from './styles';

// T3 (docs/05): card de lucro, indicadores e o botão iniciar/encerrar turno.
// Por enquanto só o "Iniciar turno", para a tela T4 ser usável; a tela
// completa (estado do turno, encerrar, lucro) é a tarefa 26.
function TodayScreen({ navigation }: TodayProps) {
  return (
    <Screen>
      <EmptyState icon="speedometer" title="Lucro de hoje" description="Em construção.">
        <Button mode="contained" style={styles.startButton} onPress={() => navigation.navigate('StartShift')}>
          Iniciar turno
        </Button>
      </EmptyState>
      <AddRecordButton />
    </Screen>
  );
}

const styles = StyleSheet.create({
  startButton: { marginTop: 24 },
});

export default TodayScreen;
