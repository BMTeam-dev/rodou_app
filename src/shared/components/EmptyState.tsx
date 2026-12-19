import type { ReactNode } from 'react';
import styled from 'styled-components/native';
import { Icon, Text } from 'react-native-paper';
import { colors } from '../../configs/colors';

type EmptyStateProps = {
  icon: string;
  title: string;
  description?: string;
  children?: ReactNode;
};

export function EmptyState({ icon, title, description, children }: EmptyStateProps) {
  return (
    <Container>
      <Icon source={icon} size={48} color={colors.auxiliary.neutral} />
      <Title variant="titleMedium">{title}</Title>
      {!!description && <Description variant="bodyMedium">{description}</Description>}
      {children}
    </Container>
  );
}

const Container = styled.View`
  flex: 1;
  padding: 24px;
  align-items: center;
  justify-content: center;
`;

const Title = styled(Text)`
  color: ${colors.auxiliary.white};
  text-align: center;
  margin-top: 16px;
`;

const Description = styled(Text)`
  color: ${colors.auxiliary.neutral};
  text-align: center;
  margin-top: 8px;
`;
