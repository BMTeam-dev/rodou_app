import { StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';
import type { EditSettingsProps } from '../../navigation/props';
import { EmptyState } from '../../shared/components/EmptyState';
import { KeyboardAvoider } from '../../shared/components/KeyboardAvoider';
import {
  FieldError,
  FixedCostFields,
  FuelFields,
  GoalFields,
  PlatformFields,
  PriceFields,
  VehicleFields,
} from '../onboarding/ConfigFields';
import { EditBody, EditFooter, Group, GroupTitle, Notice, Screen } from './styles';
import { useEditSettings } from './useEditSettings';

// T11 / F8: uma seção de Ajustes por vez, com os mesmos campos e validações
// do onboarding (F1).
function EditSettingsScreen({ navigation, route }: EditSettingsProps) {
  const { section } = route.params;
  const settings = useEditSettings(section, () => navigation.goBack());
  const { load, draft } = settings;

  if (load.status === 'failed') {
    return (
      <Screen>
        <EmptyState icon="alert-circle-outline" title="Não foi possível carregar" description="Volte e tente de novo." />
      </Screen>
    );
  }
  if (!draft) {
    return <Screen />;
  }

  const fieldProps = { draft, errors: settings.errors, update: settings.update };

  return (
    <Screen>
      <KeyboardAvoider>
        <EditBody keyboardShouldPersistTaps="handled">
          {section === 'vehicle' && (
            <>
              <Group>
                <GroupTitle variant="titleMedium">Veículo</GroupTitle>
                <VehicleFields {...fieldProps} />
              </Group>
              <Group>
                <GroupTitle variant="titleMedium">Combustível</GroupTitle>
                <FuelFields {...fieldProps} />
                <PriceFields {...fieldProps} />
              </Group>
              {/* F2.3: o custo de cada turno fica guardado nele (snapshot). */}
              <Notice variant="bodyMedium">
                Consumo e preço valem para os turnos que você encerrar daqui para a frente. Os já salvos não mudam.
              </Notice>
            </>
          )}

          {section === 'platforms' && (
            <Group>
              <GroupTitle variant="titleMedium">Em quais apps você trabalha?</GroupTitle>
              <PlatformFields {...fieldProps} />
              <Notice variant="bodyMedium">
                Turnos já salvos continuam com os ganhos de uma plataforma que você tirar daqui.
              </Notice>
            </Group>
          )}

          {section === 'costs' && (
            <>
              <Group>
                <GroupTitle variant="titleMedium">Custo fixo</GroupTitle>
                <FixedCostFields {...fieldProps} />
                {/* C14: o histórico usa a configuração atual. */}
                <Notice variant="bodyMedium">
                  Mudar o custo fixo ou os dias recalcula também os dias que já passaram, no histórico.
                </Notice>
              </Group>
              <Group>
                <GroupTitle variant="titleMedium">Meta de lucro</GroupTitle>
                <GoalFields {...fieldProps} />
                <Notice variant="bodyMedium">Deixe em branco para ficar sem meta.</Notice>
              </Group>
            </>
          )}
        </EditBody>

        <EditFooter>
          <FieldError message={settings.saveError ?? undefined} />
          <Button
            mode="contained"
            contentStyle={styles.bigButton}
            labelStyle={styles.bigLabel}
            onPress={settings.save}
            loading={settings.saving}
            disabled={settings.saving}
          >
            Salvar
          </Button>
        </EditFooter>
      </KeyboardAvoider>
    </Screen>
  );
}

// Botão grande: uso rápido, às vezes com o carro parado (docs/05).
const styles = StyleSheet.create({
  bigButton: { height: 56 },
  bigLabel: { fontSize: 17 },
});

export default EditSettingsScreen;
