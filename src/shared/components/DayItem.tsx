import styled from 'styled-components/native';
import { Text } from 'react-native-paper';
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
  hours: string | null; // "8 h 20 min"; null = dia sem turno
};

// ItemDia (docs/05): data, lucro e horas, nas listas do Histórico. O toque
// (abrir o Detalhe do dia) entra com a tarefa 29.
export function DayItem({ label, profitCents, hours }: DayItemProps) {
  const hoursText = hours ?? 'Sem turno';
  return (
    <Row accessible accessibilityLabel={`${label}: lucro ${formatCents(profitCents)}, ${hoursText}`}>
      <Day variant="titleSmall">{label}</Day>
      <Right>
        <Profit variant="titleMedium" style={{ color: TONE_COLOR[moneyTone(profitCents)] }}>
          {formatCents(profitCents)}
        </Profit>
        <Hours variant="bodySmall">{hoursText}</Hours>
      </Right>
    </Row>
  );
}

const Row = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px;
  border-radius: 12px;
  background-color: ${colors.base.tertiary};
`;

const Day = styled(Text)`
  color: ${colors.auxiliary.white};
`;

const Right = styled.View`
  align-items: flex-end;
  gap: 2px;
`;

const Profit = styled(Text)`
  font-weight: 700;
`;

const Hours = styled(Text)`
  color: ${colors.auxiliary.neutral};
`;
