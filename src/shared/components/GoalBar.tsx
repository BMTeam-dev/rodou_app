import { StyleSheet } from 'react-native';
import styled from 'styled-components/native';
import { ProgressBar, Text } from 'react-native-paper';
import { colors } from '../../configs/colors';
import { formatCents, type Cents } from '../money';

type GoalBarProps = {
  profitCents: Cents; // lucro do mês até agora
  goalCents: Cents;
  ratio: number; // 0 a 1, já limitado (goalProgress)
  remainingCents: Cents;
  reached: boolean;
};

// BarraMeta (docs/05): progresso da meta mensal + "faltam R$ X" (F6). Recebe
// os números prontos de domain/calculations/goalProgress.
export function GoalBar({ profitCents, goalCents, ratio, remainingCents, reached }: GoalBarProps) {
  const summary = reached ? 'Meta batida!' : `Faltam ${formatCents(remainingCents)}`;
  return (
    <Container
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Meta do mês: ${formatCents(profitCents)} de ${formatCents(goalCents)}. ${summary}`}
    >
      <Row>
        <Label variant="labelLarge">Meta do mês</Label>
        <Label variant="labelLarge">{formatCents(goalCents)}</Label>
      </Row>
      <ProgressBar progress={ratio} color={colors.brand.accent} style={styles.bar} />
      <Row>
        <Value variant="bodyMedium">{formatCents(profitCents)}</Value>
        <Summary variant="titleSmall" style={{ color: reached ? colors.brand.accent : colors.auxiliary.white }}>
          {summary}
        </Summary>
      </Row>
    </Container>
  );
}

const styles = StyleSheet.create({
  // O trilho precisa aparecer mesmo com a barra vazia (mês no prejuízo).
  bar: { height: 10, borderRadius: 5, backgroundColor: colors.base.primary },
});

const Container = styled.View`
  gap: 10px;
  padding: 16px 20px;
  border-radius: 16px;
  background-color: ${colors.base.tertiary};
`;

const Row = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

const Label = styled(Text)`
  color: ${colors.auxiliary.neutral};
`;

const Value = styled(Text)`
  color: ${colors.auxiliary.neutral};
`;

const Summary = styled(Text)``;
