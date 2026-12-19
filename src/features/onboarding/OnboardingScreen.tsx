import { OnboardingProps } from '../../navigation/props';
import { useAppDispatch } from '../../redux/store';
import { persistedSliceActions } from '../../redux/persistedSlice';
import { EmptyState } from '../../shared/components/EmptyState';
import { ConfirmButton, Screen } from './styles';

// T2 / F1 (docs/03 e 05): veículo, combustível, consumo, preço, custo fixo e
// meta, um tema por passo. Por enquanto só conclui, para dar acesso às abas.
// Ao implementar: salve a configuração no banco local ANTES de marcar o
// onboarding como concluído e dispare analyticsService.logOnboardingCompleted
// (não disparado aqui para não registrar conclusões falsas).
function OnboardingScreen(_props: OnboardingProps) {
  const dispatch = useAppDispatch();

  return (
    <Screen>
      <EmptyState icon="car-outline" title="Configuração inicial" description="Em construção.">
        <ConfirmButton mode="contained" onPress={() => dispatch(persistedSliceActions.setOnboardingCompleted(true))}>
          Concluir
        </ConfirmButton>
      </EmptyState>
    </Screen>
  );
}

export default OnboardingScreen;
