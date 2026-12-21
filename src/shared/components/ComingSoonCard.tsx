import styled from 'styled-components/native';
import { Button, Icon, Text } from 'react-native-paper';
import { colors } from '../../configs/colors';

type ComingSoonCardProps = {
  title: string;
  description: string;
  icon: string;
  wanted: boolean; // a pessoa já tocou "Quero!" neste recurso
  onWant: () => void;
};

// CardEmBreve (docs/05): um recurso Pro com o botão "Quero!" (F7). Depois
// do toque, o botão fica como "Pedido" e desativado.
export function ComingSoonCard({ title, description, icon, wanted, onWant }: ComingSoonCardProps) {
  return (
    <Card>
      <Icon source={icon} size={28} color={colors.brand.accent} />
      <Texts>
        <Title variant="titleSmall">{title}</Title>
        <Description variant="bodySmall">{description}</Description>
      </Texts>
      <Button
        mode={wanted ? 'text' : 'contained'}
        icon={wanted ? 'check' : undefined}
        onPress={onWant}
        disabled={wanted}
        accessibilityLabel={wanted ? `${title}: pedido registrado` : `Quero ${title}`}
      >
        {wanted ? 'Pedido' : 'Quero!'}
      </Button>
    </Card>
  );
}

const Card = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 12px;
  padding: 14px 12px 14px 16px;
  border-radius: 12px;
  background-color: ${colors.base.tertiary};
`;

const Texts = styled.View`
  flex: 1;
  gap: 2px;
`;

const Title = styled(Text)`
  color: ${colors.auxiliary.white};
`;

const Description = styled(Text)`
  color: ${colors.auxiliary.neutral};
`;
