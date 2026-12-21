import styled from 'styled-components/native';
import { Text } from 'react-native-paper';
import { colors } from '../../configs/colors';

export const Screen = styled.View`
  flex: 1;
  background-color: ${colors.base.darkest};
`;

export const Body = styled.ScrollView.attrs({
  contentContainerStyle: { padding: 24, paddingBottom: 48, gap: 28 },
})``;

export const Intro = styled(Text)`
  color: ${colors.auxiliary.neutral};
`;

export const Section = styled.View`
  gap: 10px;
`;

export const Title = styled(Text)`
  color: ${colors.auxiliary.white};
`;

export const Paragraph = styled(Text)`
  color: ${colors.auxiliary.white};
`;

export const Formula = styled(Text)`
  color: ${colors.brand.accent};
  padding: 12px 16px;
  border-radius: 12px;
  background-color: ${colors.base.tertiary};
`;

export const Example = styled(Text)`
  color: ${colors.auxiliary.neutral};
`;

export const Personal = styled.View`
  gap: 4px;
  padding: 12px 16px;
  border-radius: 12px;
  border-width: 1px;
  border-color: ${colors.brand.accent};
`;

export const PersonalLabel = styled(Text)`
  color: ${colors.brand.accent};
`;
