import { SettingsProps } from '../../navigation/props';
import { useAppDispatch } from '../../redux/store';
import { persistedSliceActions } from '../../redux/persistedSlice';
import { EmptyState } from '../../shared/components/EmptyState';
import { DebugButton, Screen } from './styles';

// T11 (docs/05): veículo, plataformas, custos, meta, backup, feedback e
// privacidade.
function SettingsScreen(_props: SettingsProps) {
  const dispatch = useAppDispatch();

  return (
    <Screen>
      <EmptyState icon="cog-outline" title="Ajustes" description="Em construção.">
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
