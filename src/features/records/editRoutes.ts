import type { Shift } from '../../services/database/models';

// Tela de edição de um turno, para quem lista os registros (Detalhe do dia,
// tarefa 29): o registro rápido abre o próprio formulário de F2.2; o turno
// ao vivo, em andamento ou encerrado, abre o EditShift.
export function shiftEditRoute(shift: Pick<Shift, 'id' | 'entryType'>) {
  return shift.entryType === 'rapido'
    ? ({ name: 'QuickShift', params: { shiftId: shift.id } } as const)
    : ({ name: 'EditShift', params: { shiftId: shift.id } } as const);
}
