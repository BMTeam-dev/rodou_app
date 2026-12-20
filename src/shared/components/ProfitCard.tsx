import type { ReactNode } from 'react';
import styled from 'styled-components/native';
import { Text } from 'react-native-paper';
import { colors } from '../../configs/colors';
import { formatCents, moneyTone, type Cents, type MoneyTone } from '../money';

const TONE_COLOR: Record<MoneyTone, string> = {
  profit: colors.money.profit,
  loss: colors.money.loss,
  neutral: colors.auxiliary.white,
};

type ProfitCardProps = {
  label: string; // ex: "Lucro de hoje"
  cents: Cents;
  children?: ReactNode; // ex: o link "Como calculamos" (F5)
};

// CardLucro (docs/05): o destaque principal da tela Hoje (F5). O sinal de
// "-" no prejuízo fica no texto, não só na cor, para quem não distingue
// verde de vermelho.
export function ProfitCard({ label, cents, children }: ProfitCardProps) {
  return (
    <Card>
      <Label variant="labelLarge">{label}</Label>
      <Value variant="displayMedium" style={{ color: TONE_COLOR[moneyTone(cents)] }} adjustsFontSizeToFit numberOfLines={1}>
        {formatCents(cents)}
      </Value>
      {children}
    </Card>
  );
}

const Card = styled.View`
  padding: 20px;
  border-radius: 16px;
  background-color: ${colors.base.tertiary};
  gap: 8px;
`;

const Label = styled(Text)`
  color: ${colors.auxiliary.neutral};
`;

const Value = styled(Text)`
  font-weight: 700;
`;
