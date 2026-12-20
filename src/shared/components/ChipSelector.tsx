import styled from 'styled-components/native';
import { Chip, Icon } from 'react-native-paper';
import { colors } from '../../configs/colors';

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
            icon={({ size }) => <Icon source={option.icon} size={size} color={iconColor} />}
            selected={selected}
            onPress={() => onChange(option.value)}
            style={{ backgroundColor: selected ? colors.brand.accent : colors.base.primary }}
            textStyle={{ color: foreground }}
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
