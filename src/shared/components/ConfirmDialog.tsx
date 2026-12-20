import { Button, Dialog, Portal, Text } from 'react-native-paper';
import { colors } from '../../configs/colors';

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string; // o verbo da ação, ex: "Excluir", não "OK"
  cancelLabel?: string;
  destructive?: boolean; // exclusão ou importação que substitui dados
  onConfirm: () => void;
  onDismiss: () => void;
};

// DialogoConfirmacao (docs/05): exclusões (RG5) e importação de backup.
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancelar',
  destructive = false,
  onConfirm,
  onDismiss,
}: ConfirmDialogProps) {
  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss}>
        <Dialog.Title>{title}</Dialog.Title>
        <Dialog.Content>
          <Text variant="bodyMedium">{message}</Text>
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={onDismiss}>{cancelLabel}</Button>
          <Button onPress={onConfirm} textColor={destructive ? colors.auxiliary.negative : undefined}>
            {confirmLabel}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}
