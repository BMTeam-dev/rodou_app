import styled from 'styled-components/native';
import { Text } from 'react-native-paper';
import { colors } from '../../configs/colors';
import type { ProFeature } from '../../services/analytics/analytics.service';
import { ComingSoonCard } from '../../shared/components/ComingSoonCard';
import { PRO_FEATURE_CARDS } from './proFeatures';

type ComingSoonSectionProps = {
  isWanted: (feature: ProFeature) => boolean;
  onWant: (feature: ProFeature) => void;
};

// Seção "Em breve" de Ajustes (F7, H4). O agradecimento fica com a tela,
// que tem onde mostrar o aviso por cima de tudo.
export function ComingSoonSection({ isWanted, onWant }: ComingSoonSectionProps) {
  return (
    <Section>
      <Title variant="titleMedium" accessibilityRole="header">
        Em breve
      </Title>
      <Intro variant="bodyMedium">Estamos decidindo o que fazer primeiro. Toque em Quero! no que você usaria.</Intro>
      {PRO_FEATURE_CARDS.map(card => (
        <ComingSoonCard
          key={card.feature}
          title={card.title}
          description={card.description}
          icon={card.icon}
          wanted={isWanted(card.feature)}
          onWant={() => onWant(card.feature)}
        />
      ))}
    </Section>
  );
}

const Section = styled.View`
  gap: 8px;
  margin-top: 8px;
`;

const Title = styled(Text)`
  color: ${colors.auxiliary.white};
`;

const Intro = styled(Text)`
  color: ${colors.auxiliary.neutral};
  margin-bottom: 4px;
`;
