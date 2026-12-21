import { useState } from 'react';
import { crashReportingService } from '../../services/crashReporting/crashReporting.service';
import { RecordError } from '../../services/database/errors';

const GENERIC_ERROR = 'Não foi possível excluir. Tente de novo.';

// Exclusão de um registro pela tela de edição (RG5). A confirmação é do
// DeleteRecordButton; aqui fica só a chamada e o erro.
export function useRecordRemoval(remove: () => Promise<void>, onRemoved: () => void, errorContext: string) {
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);

  const confirmRemove = async () => {
    setRemoving(true);
    setRemoveError(null);
    try {
      await remove();
      onRemoved();
    } catch (failure) {
      // Já excluído (por exemplo, em outra tela aberta antes): o resultado é
      // o que a pessoa pediu.
      if (failure instanceof RecordError && failure.code === 'NOT_FOUND') {
        onRemoved();
        return;
      }
      setRemoving(false);
      if (!(failure instanceof RecordError)) {
        crashReportingService.recordError(failure, errorContext);
      }
      setRemoveError(failure instanceof RecordError ? failure.message : GENERIC_ERROR);
    }
  };

  return { removing, removeError, confirmRemove };
}
