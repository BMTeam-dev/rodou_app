import styled from 'styled-components/native';
import { Text } from 'react-native-paper';
import { colors } from '../../configs/colors';

export const Screen = styled.View`
  flex: 1;
  background-color: ${colors.base.darkest};
`;

export const Body = styled.ScrollView.attrs({
  contentContainerStyle: { padding: 24, gap: 16 },
})``;

export const SectionList = styled.View`
  gap: 8px;
`;

export const Row = styled.Pressable`
  flex-direction: row;
  align-items: center;
  gap: 8px;
  padding: 16px 12px 16px 20px;
  border-radius: 12px;
  background-color: ${colors.base.tertiary};
`;

export const RowText = styled.View`
  flex: 1;
  gap: 4px;
`;

export const RowTitle = styled(Text)`
  color: ${colors.auxiliary.white};
`;

export const RowSummary = styled(Text)`
  color: ${colors.auxiliary.neutral};
`;

export const LinkRow = styled.Pressable`
  flex-direction: row;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  margin-top: 8px;
`;

export const LinkText = styled(Text)`
  color: ${colors.brand.accent};
`;

export const Version = styled(Text)`
  color: ${colors.auxiliary.neutral};
  text-align: center;
`;

// Tela de edição de uma seção.
export const EditBody = styled.ScrollView.attrs({
  contentContainerStyle: { padding: 24, gap: 24 },
})``;

export const Group = styled.View`
  gap: 4px;
`;

export const GroupTitle = styled(Text)`
  color: ${colors.auxiliary.white};
`;

export const Notice = styled(Text)`
  color: ${colors.auxiliary.neutral};
  margin-top: 8px;
`;

export const EditFooter = styled.View`
  padding: 8px 24px 24px;
  gap: 4px;
`;
