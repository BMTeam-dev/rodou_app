import type { ComponentProps } from 'react';
import { StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';

type PaperButtonProps = ComponentProps<typeof Button>;

// Mínimo de toque do Android (48dp). docs/05 pede botões grandes porque o app
// é usado com pressa, às vezes com o carro parado no trânsito (tarefa 35).
export const MIN_TOUCH_SIZE = 48;
const PRIMARY_HEIGHT = 56;

export type PrimaryButtonProps = Omit<PaperButtonProps, 'mode'>;

// A ação principal da tela: no máximo uma por tela (docs/05).
export function PrimaryButton({ contentStyle, labelStyle, ...props }: PrimaryButtonProps) {
  return (
    <Button
      {...props}
      mode="contained"
      contentStyle={[styles.primary, contentStyle]}
      labelStyle={[styles.primaryLabel, labelStyle]}
    />
  );
}

export type SecondaryButtonProps = Omit<PaperButtonProps, 'mode'> & {
  mode?: 'text' | 'outlined';
  // Mesma altura do PrimaryButton, quando os dois ficam um embaixo do outro.
  large?: boolean;
};

// Qualquer outro botão (texto ou contorno), já com a área de toque mínima.
export function SecondaryButton({ mode = 'text', large = false, contentStyle, labelStyle, ...props }: SecondaryButtonProps) {
  return (
    <Button
      {...props}
      mode={mode}
      contentStyle={[large ? styles.primary : styles.secondary, contentStyle]}
      labelStyle={[large && styles.primaryLabel, labelStyle]}
    />
  );
}

const styles = StyleSheet.create({
  primary: { height: PRIMARY_HEIGHT },
  primaryLabel: { fontSize: 17 },
  secondary: { minHeight: MIN_TOUCH_SIZE },
});
