import { StyleSheet } from 'react-native';
import styled from 'styled-components/native';
import { Chip, Icon } from 'react-native-paper';
import { colors } from '../../configs/colors';
import { MIN_TOUCH_SIZE } from './Buttons';

export type ChipOption<T extends string> = {
  value: T;
  label: string;
  icon: string; // nome do Material Design Icons
};

type ChipSelectorProps<T extends string> = {
  options: readonly ChipOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
};

// Função que desenha o ícone, e não um componente criado a cada render: o
// Paper a chama direto, com o tamanho do chip.
function chipIcon(source: string, color: string) {
  return ({ size }: { size: number }) => <Icon source={source} size={size} color={color} />;
}

// SeletorCategoria (docs/05): chips com ícone, escolha única. Genérico
// porque shared/ não pode importar de services/ (onde estão as categorias);
// as opções de despesa ficam em features/expenses/expenseCategories.ts.
export function ChipSelector<T extends string>({ options, value, onChange }: ChipSelectorProps<T>) {
  return (
    <Row accessibilityRole="radiogroup">
      {options.map(option => {
        const selected = option.value === value;
        // Com ícone próprio, o Paper não mostra o "✓" do selecionado e o
        // realce padrão é sutil demais para uso rápido: o selecionado ganha
        // a cor da marca. O ícone recebe a cor explicitamente porque o Paper
        // o pinta com a cor da marca, que some no fundo do selecionado.
        const foreground = selected ? colors.base.darkest : colors.auxiliary.white;
        const iconColor = selected ? colors.base.darkest : colors.brand.accent;
        return (
          <Chip
            key={option.value}
            icon={chipIcon(option.icon, iconColor)}
            selected={selected}
            onPress={() => onChange(option.value)}
            style={{ backgroundColor: selected ? colors.brand.accent : colors.base.primary }}
            textStyle={[styles.label, { color: foreground }]}
            selectedColor={foreground}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
          >
            {option.label}
          </Chip>
        );
      })}
    </Row>
  );
}

const Row = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
`;

// O chip do Paper tem 32 de altura, abaixo do mínimo de toque. A margem
// vai no texto (e não no chip) porque é o conteúdo que dá a altura da área
// que recebe o toque; o fundo do chip só acompanha (tarefa 35).
const LABEL_LINE_HEIGHT = 24;
const styles = StyleSheet.create({
  label: { lineHeight: LABEL_LINE_HEIGHT, marginVertical: (MIN_TOUCH_SIZE - LABEL_LINE_HEIGHT) / 2 },
});
