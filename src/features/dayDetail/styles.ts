import styled from 'styled-components/native';
import { Text } from 'react-native-paper';
import { colors } from '../../configs/colors';

export const Screen = styled.View`
  flex: 1;
  background-color: ${colors.base.darkest};
`;

export const Body = styled.ScrollView.attrs({
  contentContainerStyle: { padding: 24, paddingBottom: 48, gap: 16 },
})``;

export const IndicatorGrid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  row-gap: 20px;
  padding: 20px;
  border-radius: 16px;
  background-color: ${colors.base.tertiary};
`;

export const IndicatorCell = styled.View`
  width: 50%;
`;

export const SectionHeader = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
`;

export const SectionTitle = styled(Text)`
  color: ${colors.auxiliary.neutral};
`;

export const OutOfProfitTag = styled(Text)`
  color: ${colors.auxiliary.warning};
  border: 1px solid ${colors.auxiliary.warning};
  border-radius: 8px;
  padding: 0 8px;
`;

export const List = styled.View`
  gap: 8px;
`;

export const Row = styled.Pressable`
  flex-direction: row;
  align-items: center;
  gap: 8px;
  padding: 14px 12px 14px 20px;
  border-radius: 12px;
  background-color: ${colors.base.tertiary};
`;

export const RowText = styled.View`
  flex: 1;
  gap: 2px;
`;

export const RowTitle = styled(Text)`
  color: ${colors.auxiliary.white};
`;

export const RowSubtitle = styled(Text)`
  color: ${colors.auxiliary.neutral};
`;

export const RowValue = styled(Text)`
  color: ${colors.auxiliary.white};
  font-weight: 700;
`;

export const PendingProfit = styled(Text)`
  color: ${colors.auxiliary.white};
`;

export const Hint = styled(Text)`
  color: ${colors.auxiliary.neutral};
`;

export const EmptyText = styled(Text)`
  color: ${colors.auxiliary.neutral};
  text-align: center;
  padding: 24px 0;
`;
