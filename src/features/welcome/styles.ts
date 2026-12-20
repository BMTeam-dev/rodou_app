import styled from 'styled-components/native';
import { Text } from 'react-native-paper';
import { colors } from '../../configs/colors';

export const Screen = styled.View`
  flex: 1;
  padding: 24px;
  background-color: ${colors.base.darkest};
`;

export const Hero = styled.View`
  flex: 1;
  justify-content: center;
`;

// 120 = --logo-width do splash:generate (package.json)
export const Logo = styled.Image`
  width: 120px;
  height: 120px;
  margin-bottom: 32px;
`;

export const Title = styled(Text)`
  color: ${colors.auxiliary.white};
`;

export const Subtitle = styled(Text)`
  color: ${colors.auxiliary.neutral};
  margin-top: 12px;
`;

export const Actions = styled.View`
  gap: 12px;
`;
