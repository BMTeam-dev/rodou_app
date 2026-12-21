import { SettingsProps } from '../../navigation/props';
import { useAppDispatch } from '../../redux/store';
import { persistedSliceActions } from '../../redux/persistedSlice';
import { EmptyState } from '../../shared/components/EmptyState';
import { DebugButton, HowLinkButton, Screen } from './styles';

// T11 (docs/05): veículo, plataformas, custos, meta, backup, feedback e
// privacidade.
function SettingsScreen({ navigation }: SettingsProps) {
  const dispatch = useAppDispatch();

  return (
    <Screen>
      <EmptyState icon="cog-outline" title="Ajustes" description="Em construção.">
        {/* F8: link "Como calculamos" (T12). Fica quando a tela for montada
            (tarefa 30). */}
        <HowLinkButton mode="outlined" icon="calculator-variant-outline" onPress={() => navigation.navigate('HowWeCalculate')}>
          Como calculamos
        </HowLinkButton>
        {/* Só em debug: volta para Boas-vindas sem limpar os dados do app. */}
        {__DEV__ && (
          <DebugButton mode="text" onPress={() => dispatch(persistedSliceActions.setOnboardingCompleted(false))}>
            Refazer onboarding (debug)
          </DebugButton>
        )}
      </EmptyState>
    </Screen>
  );
}

export default SettingsScreen;
