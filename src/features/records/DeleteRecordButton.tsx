import { useState } from 'react';
import { colors } from '../../configs/colors';
import { ConfirmDialog } from '../../shared/components/ConfirmDialog';
import { SecondaryButton } from '../../shared/components/Buttons';

type DeleteRecordButtonProps = {
  title: string; // "Excluir este turno?"
  message: string;
  onConfirm: () => void;
  deleting: boolean;
  disabled?: boolean;
};

// "Excluir" das telas de edição, sempre com confirmação (RG5). Botão de
// texto abaixo do "Salvar": uma ação principal por tela (docs/05), e a
// exclusão não fica onde se toca sem querer.
export function DeleteRecordButton({ title, message, onConfirm, deleting, disabled }: DeleteRecordButtonProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <SecondaryButton
        icon="trash-can-outline"
        textColor={colors.auxiliary.negative}
        onPress={() => setConfirming(true)}
        loading={deleting}
        disabled={disabled || deleting}
      >
        Excluir
      </SecondaryButton>
      <ConfirmDialog
        visible={confirming}
        title={title}
        message={message}
        confirmLabel="Excluir"
        destructive
        onConfirm={() => {
          setConfirming(false);
          onConfirm();
        }}
        onDismiss={() => setConfirming(false)}
      />
    </>
  );
}
