import { StyleSheet } from 'react-native';
import { Button, Icon } from 'react-native-paper';
import { colors } from '../../configs/colors';
import type { SettingsProps } from '../../navigation/props';
import { persistedSliceActions } from '../../redux/persistedSlice';
import { useAppDispatch } from '../../redux/store';
import { APP_VERSION } from '../../shared/appVersion';
import { EmptyState } from '../../shared/components/EmptyState';
import { SECTION_TITLES, SETTINGS_SECTIONS, sectionSummary } from './settingsRules';
import {
  Body,
  LinkRow,
  LinkText,
  Row,
  RowSummary,
  RowText,
  RowTitle,
  Screen,
  SectionList,
  Version,
} from './styles';
import { useSettings } from './useSettings';

// T11 / F8 (docs/03 e 05): a configuração em seções, cada uma abrindo a
// própria edição. Backup, "Em breve", feedback e privacidade entram aqui
// nas tarefas 31 a 33 e 38.
function SettingsScreen({ navigation }: SettingsProps) {
  const dispatch = useAppDispatch();
  const { state, reload } = useSettings();

  if (state.status === 'failed') {
    return (
      <Screen>
        <EmptyState icon="alert-circle-outline" title="Não foi possível carregar" description="Tente de novo.">
          <Button mode="contained" style={styles.retry} onPress={reload}>
            Tentar de novo
          </Button>
        </EmptyState>
      </Screen>
    );
  }

  return (
    <Screen>
      <Body>
        {state.status === 'ready' && (
          <SectionList>
            {SETTINGS_SECTIONS.map(section => {
              const summary = sectionSummary(section, state.config);
              return (
                <Row
                  key={section}
                  onPress={() => navigation.navigate('EditSettings', { section })}
                  accessibilityRole="button"
                  accessibilityLabel={`${SECTION_TITLES[section]}: ${summary}`}
                  accessibilityHint="Abre para editar"
                >
                  <RowText>
                    <RowTitle variant="titleMedium">{SECTION_TITLES[section]}</RowTitle>
                    <RowSummary variant="bodyMedium">{summary}</RowSummary>
                  </RowText>
                  <Icon source="chevron-right" size={24} color={colors.auxiliary.neutral} />
                </Row>
              );
            })}
          </SectionList>
        )}

        {/* F8: link "Como calculamos" (T12). */}
        <LinkRow onPress={() => navigation.navigate('HowWeCalculate')} accessibilityRole="button">
          <Icon source="calculator-variant-outline" size={24} color={colors.brand.accent} />
          <LinkText variant="titleMedium">Como calculamos</LinkText>
        </LinkRow>

        <Version variant="bodyMedium">Versão {APP_VERSION}</Version>

        {/* Só em debug: volta para Boas-vindas sem limpar os dados do app. */}
        {__DEV__ && (
          <Button mode="text" onPress={() => dispatch(persistedSliceActions.setOnboardingCompleted(false))}>
            Refazer onboarding (debug)
          </Button>
        )}
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  retry: { marginTop: 24 },
});

export default SettingsScreen;
