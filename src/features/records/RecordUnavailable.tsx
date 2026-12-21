import { StyleSheet } from 'react-native';
import { EmptyState } from '../../shared/components/EmptyState';
import { PrimaryButton } from '../../shared/components/Buttons';

type RecordUnavailableProps = {
  reason: 'notFound' | 'failed';
  onBack: () => void;
};

// Tela de edição aberta para um registro que não existe mais (excluído em
// outra tela) ou que não carregou.
export function RecordUnavailable({ reason, onBack }: RecordUnavailableProps) {
  const notFound = reason === 'notFound';
  return (
    <EmptyState
      icon={notFound ? 'file-question-outline' : 'alert-circle-outline'}
      title={notFound ? 'Registro não encontrado' : 'Não foi possível abrir'}
      description={notFound ? 'Ele pode ter sido excluído.' : 'Volte e tente de novo.'}
    >
      <PrimaryButton style={styles.button} onPress={onBack}>
        Voltar
      </PrimaryButton>
    </EmptyState>
  );
}

const styles = StyleSheet.create({
  button: { marginTop: 24 },
});
