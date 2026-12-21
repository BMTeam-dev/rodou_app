import styled from 'styled-components/native';
import { Icon, Text } from 'react-native-paper';
import { colors } from '../../configs/colors';
import { formatCents, moneyTone, type Cents, type MoneyTone } from '../money';

const TONE_COLOR: Record<MoneyTone, string> = {
  profit: colors.money.profit,
  loss: colors.money.loss,
  neutral: colors.auxiliary.white,
};

type DayItemProps = {
  label: string; // "Seg, 21/12"
  profitCents: Cents;
  detail: string; // horas ("8 h 20 min") ou o motivo de não ter ("Sem turno")
  onPress: () => void;
};

// ItemDia (docs/05): data, lucro e horas, nas listas do Histórico. O toque
// abre o Detalhe do dia (T10).
export function DayItem({ label, profitCents, detail, onPress }: DayItemProps) {
  return (
    <Row
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}: lucro ${formatCents(profitCents)}, ${detail}`}
      accessibilityHint="Abre os registros do dia"
    >
      <Day variant="titleSmall">{label}</Day>
      <Right>
        <Profit variant="titleMedium" style={{ color: TONE_COLOR[moneyTone(profitCents)] }}>
          {formatCents(profitCents)}
        </Profit>
        <Hours variant="bodySmall">{detail}</Hours>
      </Right>
      <Icon source="chevron-right" size={24} color={colors.auxiliary.neutral} />
    </Row>
  );
}

const Row = styled.Pressable`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 14px 12px 14px 20px;
  border-radius: 12px;
  background-color: ${colors.base.tertiary};
`;

const Day = styled(Text)`
  color: ${colors.auxiliary.white};
`;

const Right = styled.View`
  flex: 1;
  align-items: flex-end;
  gap: 2px;
`;

const Profit = styled(Text)`
  font-weight: 700;
`;

const Hours = styled(Text)`
  color: ${colors.auxiliary.neutral};
`;
