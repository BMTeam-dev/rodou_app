import { StyleSheet } from 'react-native';
import { Icon } from 'react-native-paper';
import { colors } from '../../configs/colors';
import { isProfitPending } from '../../domain/calculations/daySummary';
import type { DayDetailProps } from '../../navigation/props';
import { today } from '../../shared/calendar';
import { EmptyState } from '../../shared/components/EmptyState';
import { Indicator } from '../../shared/components/Indicator';
import { ProfitCard } from '../../shared/components/ProfitCard';
import { pendingProfitMessage, todayIndicators } from '../today/todayRules';
import { PrimaryButton } from '../../shared/components/Buttons';
import type { RecordRow } from './dayDetailRules';
import {
  Body,
  EmptyText,
  Hint,
  IndicatorCell,
  IndicatorGrid,
  List,
  OutOfProfitTag,
  PendingProfit,
  Row,
  RowSubtitle,
  RowText,
  RowTitle,
  RowValue,
  Screen,
  SectionHeader,
  SectionTitle,
} from './styles';
import { useDayDetail } from './useDayDetail';

// T10 (docs/05): números do dia e a lista de turnos, despesas e
// abastecimentos, cada um abrindo a própria tela de edição (RG5). Excluir
// fica dentro da tela de edição, com confirmação.
function DayDetailScreen({ navigation, route }: DayDetailProps) {
  const { state, reload } = useDayDetail(route.params.date);
  const isToday = route.params.date === today();

  if (state.status === 'loading') {
    return <Screen />;
  }

  if (state.status === 'failed') {
    return (
      <Screen>
        <EmptyState icon="alert-circle-outline" title="Não foi possível carregar" description="Tente de novo.">
          <PrimaryButton style={styles.retry} onPress={reload}>
            Tentar de novo
          </PrimaryButton>
        </EmptyState>
      </Screen>
    );
  }

  const { summary, shifts, expenses, refuels } = state.view;
  const open = ({ route: target }: RecordRow) => {
    switch (target.name) {
      case 'QuickShift':
        return navigation.navigate('QuickShift', target.params);
      case 'EditShift':
        return navigation.navigate('EditShift', target.params);
      case 'Expense':
        return navigation.navigate('Expense', target.params);
      case 'Refuel':
        return navigation.navigate('Refuel', target.params);
    }
  };

  const section = (title: string, rows: RecordRow[], tag?: string) =>
    rows.length > 0 && (
      <>
        <SectionHeader>
          <SectionTitle variant="labelLarge">{title}</SectionTitle>
          {tag && <OutOfProfitTag variant="labelSmall">{tag}</OutOfProfitTag>}
        </SectionHeader>
        <List>
          {rows.map(row => (
            <Row
              key={row.key}
              onPress={() => open(row)}
              accessibilityRole="button"
              accessibilityLabel={[row.title, row.subtitle, row.value].filter(Boolean).join(', ')}
              accessibilityHint="Abre para editar ou excluir"
            >
              <RowText>
                <RowTitle variant="titleSmall">{row.title}</RowTitle>
                {row.subtitle ? <RowSubtitle variant="bodySmall">{row.subtitle}</RowSubtitle> : null}
              </RowText>
              <RowValue variant="titleSmall">{row.value}</RowValue>
              <Icon source="chevron-right" size={24} color={colors.auxiliary.neutral} />
            </Row>
          ))}
        </List>
      </>
    );

  return (
    <Screen>
      <Body>
        {summary === null ? (
          <EmptyText variant="bodyMedium">Nenhum registro neste dia.</EmptyText>
        ) : (
          <>
            <ProfitCard label="Lucro do dia" cents={isProfitPending(summary) ? null : summary.netProfitCents}>
              {isProfitPending(summary) && (
                <PendingProfit variant="bodyLarge">{pendingProfitMessage(summary, isToday)}</PendingProfit>
              )}
            </ProfitCard>
            <IndicatorGrid>
              {todayIndicators(summary).map(item => (
                <IndicatorCell key={item.label}>
                  <Indicator label={item.label} value={item.value} tone={item.tone} />
                </IndicatorCell>
              ))}
            </IndicatorGrid>
            {section('Turnos', shifts)}
            {section('Despesas', expenses)}
            {section('Abastecimentos', refuels, 'Fora do lucro')}
            {refuels.length > 0 && (
              // C10: o combustível já entra no lucro pelo km de cada turno.
              <Hint variant="bodySmall">
                Abastecimento não sai do lucro: o combustível já é descontado pelos km de cada turno.
              </Hint>
            )}
          </>
        )}
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  retry: { marginTop: 24 },
});

export default DayDetailScreen;
