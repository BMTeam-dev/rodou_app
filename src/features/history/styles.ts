import styled from 'styled-components/native';
import { Text } from 'react-native-paper';
import { colors } from '../../configs/colors';

export const Screen = styled.View`
  flex: 1;
  background-color: ${colors.base.darkest};
`;

export const Header = styled.View`
  padding: 16px 24px 8px;
  gap: 12px;
`;

export const PeriodRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

export const PeriodLabel = styled(Text)`
  color: ${colors.auxiliary.white};
  flex: 1;
  text-align: center;
`;

// Espaço no fim para o "+" flutuante não cobrir o último dia.
export const Body = styled.ScrollView.attrs({
  contentContainerStyle: { padding: 24, paddingTop: 8, paddingBottom: 112, gap: 16 },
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

export const SectionTitle = styled(Text)`
  color: ${colors.auxiliary.neutral};
  margin-top: 8px;
`;

export const DayList = styled.View`
  gap: 8px;
`;

export const EmptyText = styled(Text)`
  color: ${colors.auxiliary.neutral};
  text-align: center;
  padding: 24px 0;
`;
