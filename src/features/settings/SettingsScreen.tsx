import { StyleSheet } from 'react-native';
import { Icon, Snackbar, Switch } from 'react-native-paper';
import { colors } from '../../configs/colors';
import type { SettingsProps } from '../../navigation/props';
import { persistedSliceActions } from '../../redux/persistedSlice';
import { useAppDispatch } from '../../redux/store';
import { APP_VERSION } from '../../shared/appVersion';
import { ConfirmDialog } from '../../shared/components/ConfirmDialog';
import { EmptyState } from '../../shared/components/EmptyState';
import { useBackup } from '../backup/useBackup';
import { ComingSoonSection } from '../comingSoon/ComingSoonSection';
import { useComingSoon } from '../comingSoon/useComingSoon';
import { useFeedback } from '../feedback/useFeedback';
import { usePrivacy } from '../privacy/usePrivacy';
import { PrimaryButton, SecondaryButton } from '../../shared/components/Buttons';
import { SECTION_TITLES, SETTINGS_SECTIONS, sectionSummary } from './settingsRules';
import {
  Body,
  GroupHint,
  GroupLabel,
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
// própria edição, "Sugerir melhoria", backup e privacidade (F8) e o card "Em
// breve" (F7).
function SettingsScreen({ navigation }: SettingsProps) {
  const dispatch = useAppDispatch();
  const { state, reload } = useSettings();
  const comingSoon = useComingSoon();
  const feedback = useFeedback();
  const backup = useBackup(reload);
  const privacy = usePrivacy();

  return (
    <Screen>
      <Body>
        {/* Só a configuração some: sem ela, "Importar backup" (logo abaixo) é
            o jeito de recuperar o app. */}
        {state.status === 'failed' && (
          <EmptyState icon="alert-circle-outline" title="Não foi possível carregar" description="Tente de novo.">
            <PrimaryButton style={styles.retry} onPress={reload}>
              Tentar de novo
            </PrimaryButton>
          </EmptyState>
        )}
        {state.status !== 'loading' && (
          <SectionList>
            {state.status === 'ready' && SETTINGS_SECTIONS.map(section => {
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
            {/* F8: link "Como calculamos" (T12), no mesmo formato das seções. */}
            <Row
              onPress={() => navigation.navigate('HowWeCalculate')}
              accessibilityRole="button"
              accessibilityLabel="Como calculamos: como o app chega no seu lucro"
            >
              <RowText>
                <RowTitle variant="titleMedium">Como calculamos</RowTitle>
                <RowSummary variant="bodyMedium">Como o app chega no seu lucro</RowSummary>
              </RowText>
              <Icon source="chevron-right" size={24} color={colors.auxiliary.neutral} />
            </Row>
            {/* F7 (C16): abre o app de e-mail. */}
            <Row
              onPress={feedback.open}
              accessibilityRole="button"
              accessibilityLabel="Sugerir melhoria: conte o que falta ou o que pode melhorar"
              accessibilityHint="Abre o seu app de e-mail"
            >
              <RowText>
                <RowTitle variant="titleMedium">Sugerir melhoria</RowTitle>
                <RowSummary variant="bodyMedium">Conte o que falta ou o que pode melhorar</RowSummary>
              </RowText>
              <Icon source="email-outline" size={24} color={colors.auxiliary.neutral} />
            </Row>
          </SectionList>
        )}

        {/* F8 / fluxo 7: backup em arquivo. */}
        <SectionList>
          <GroupLabel variant="titleMedium" accessibilityRole="header">
            Backup
          </GroupLabel>
          <Row
            onPress={backup.export}
            disabled={backup.busy}
            accessibilityRole="button"
            accessibilityLabel="Exportar backup: salva tudo num arquivo"
          >
            <RowText>
              <RowTitle variant="titleMedium">Exportar backup</RowTitle>
              <RowSummary variant="bodyMedium">Salva tudo num arquivo para guardar ou levar para outro celular</RowSummary>
            </RowText>
            <Icon source="share-variant-outline" size={24} color={colors.auxiliary.neutral} />
          </Row>
          <Row
            onPress={backup.choose}
            disabled={backup.busy}
            accessibilityRole="button"
            accessibilityLabel="Importar backup: substitui os dados deste celular"
          >
            <RowText>
              <RowTitle variant="titleMedium">Importar backup</RowTitle>
              <RowSummary variant="bodyMedium">Substitui os dados deste celular pelos de um arquivo</RowSummary>
            </RowText>
            <Icon source="file-import-outline" size={24} color={colors.auxiliary.neutral} />
          </Row>
          <GroupHint variant="bodySmall">O arquivo tem seus ganhos e gastos. Guarde em lugar seguro.</GroupHint>
        </SectionList>

        {/* F8 (C19): estatísticas de uso e política de privacidade. */}
        <SectionList>
          <GroupLabel variant="titleMedium" accessibilityRole="header">
            Privacidade
          </GroupLabel>
          <Row
            onPress={privacy.toggleAnalytics}
            accessibilityRole="switch"
            accessibilityState={{ checked: privacy.analyticsEnabled }}
            accessibilityLabel="Estatísticas de uso: ajudam a melhorar o app, sem seus valores"
          >
            <RowText>
              <RowTitle variant="titleMedium">Estatísticas de uso</RowTitle>
              <RowSummary variant="bodyMedium">Ajudam a melhorar o app. Seus valores nunca são enviados</RowSummary>
            </RowText>
            <Switch value={privacy.analyticsEnabled} onValueChange={privacy.toggleAnalytics} />
          </Row>
          <Row
            onPress={privacy.openPolicy}
            accessibilityRole="link"
            accessibilityLabel="Política de privacidade: o que fica no celular e o que sai dele"
            accessibilityHint="Abre no navegador"
          >
            <RowText>
              <RowTitle variant="titleMedium">Política de privacidade</RowTitle>
              <RowSummary variant="bodyMedium">O que fica no celular e o que sai dele</RowSummary>
            </RowText>
            <Icon source="open-in-new" size={24} color={colors.auxiliary.neutral} />
          </Row>
        </SectionList>

        <ComingSoonSection isWanted={comingSoon.isWanted} onWant={comingSoon.want} />

        <Version variant="bodyMedium">Versão {APP_VERSION}</Version>

        {/* Só em debug: volta para Boas-vindas sem limpar os dados do app. */}
        {__DEV__ && (
          <SecondaryButton onPress={() => dispatch(persistedSliceActions.setOnboardingCompleted(false))}>
            Refazer onboarding (debug)
          </SecondaryButton>
        )}
      </Body>
      <Snackbar visible={comingSoon.message !== null} onDismiss={comingSoon.hideMessage} duration={5000}>
        {comingSoon.message ?? ''}
      </Snackbar>
      <Snackbar visible={backup.message !== null} onDismiss={backup.hideMessage} duration={5000}>
        {backup.message ?? ''}
      </Snackbar>
      <Snackbar visible={privacy.message !== null} onDismiss={privacy.hideMessage} duration={8000}>
        {privacy.message ?? ''}
      </Snackbar>
      <ConfirmDialog
        visible={backup.pendingSummary !== null}
        title="Substituir os dados?"
        message={`${backup.pendingSummary ?? ''} Isso substitui todos os dados deste celular e não dá para desfazer.`}
        confirmLabel="Substituir"
        destructive
        onConfirm={backup.confirm}
        onDismiss={backup.cancel}
      />
      <Snackbar visible={feedback.noMailApp} onDismiss={feedback.hideNoMailApp} duration={8000}>
        {`Não achamos um app de e-mail. Mande sua sugestão para ${feedback.email}`}
      </Snackbar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  retry: { marginTop: 24 },
});

export default SettingsScreen;
