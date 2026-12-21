import { useEffect, useState } from 'react';
import type { HowWeCalculateProps } from '../../navigation/props';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { getRepositories } from '../../services/database/database.service';
import type { AppConfig } from '../../services/database/models';
import { calcSections } from './howWeCalculateContent';
import {
  Body,
  Example,
  Formula,
  Intro,
  Paragraph,
  Personal,
  PersonalLabel,
  Screen,
  Section,
  Title,
} from './styles';

// T12 (docs/05): as contas de F5 em linguagem simples, abertas por Hoje e
// por Ajustes. Pilar 5 de docs/01: a pessoa só confia no lucro que entende.
function HowWeCalculateScreen(_props: HowWeCalculateProps) {
  // Sem a configuração (erro ao ler), a tela mostra só o texto fixo: as
  // linhas "Com os seus números" são um extra, não o conteúdo.
  const [config, setConfig] = useState<AppConfig | null>(null);

  useEffect(() => {
    let active = true;
    getRepositories()
      .then(({ config: configRepository }) => configRepository.get())
      .then(appConfig => active && setConfig(appConfig))
      .catch(error => crashReportingService.recordError(error, 'how_we_calculate_load'));
    return () => {
      active = false;
    };
  }, []);

  return (
    <Screen>
      <Body>
        <Intro variant="bodyLarge">
          Todas as contas são feitas no seu celular, com o que você registrou. Veja como chegamos em cada número.
        </Intro>
        {calcSections(config).map(section => (
          <Section key={section.key}>
            <Title variant="titleMedium" accessibilityRole="header">
              {section.title}
            </Title>
            {section.paragraphs.map(paragraph => (
              <Paragraph key={paragraph} variant="bodyMedium">
                {paragraph}
              </Paragraph>
            ))}
            {!!section.formula && <Formula variant="bodyMedium">{section.formula}</Formula>}
            {!!section.example && <Example variant="bodyMedium">{section.example}</Example>}
            {!!section.personal && (
              <Personal>
                <PersonalLabel variant="labelLarge">Com os seus números</PersonalLabel>
                <Paragraph variant="bodyMedium">{section.personal}</Paragraph>
              </Personal>
            )}
          </Section>
        ))}
      </Body>
    </Screen>
  );
}

export default HowWeCalculateScreen;
