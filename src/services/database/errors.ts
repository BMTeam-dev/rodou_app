import { MAX_DESCRIPTION_LENGTH } from './models';

// Erro de regra de negócio com código estável (para a tela decidir o que
// fazer) e mensagem em português pronta para mostrar. Os erros crus do
// SQLite ("UNIQUE constraint failed...") nunca devem chegar à pessoa.
export type RecordErrorCode =
  | 'NOT_FOUND'
  | 'SHIFT_ALREADY_OPEN'
  | 'SHIFT_NOT_OPEN'
  | 'SHIFT_STILL_OPEN'
  | 'SHIFT_WRONG_TYPE'
  | 'END_KM_BELOW_START'
  | 'END_BEFORE_START'
  | 'INVALID_DURATION'
  | 'INVALID_PLATFORM'
  | 'DUPLICATE_PLATFORM'
  | 'NO_PLATFORMS'
  | 'DESCRIPTION_TOO_LONG';

const MESSAGES: Record<RecordErrorCode, string> = {
  NOT_FOUND: 'Registro não encontrado.',
  SHIFT_ALREADY_OPEN: 'Já tem um turno em andamento. Encerre esse turno antes de iniciar outro.',
  SHIFT_NOT_OPEN: 'Este turno já foi encerrado.',
  SHIFT_STILL_OPEN: 'Este turno ainda está em andamento. Encerre o turno antes de mudar o fim.',
  SHIFT_WRONG_TYPE: 'Esta ação não vale para este tipo de turno.',
  END_KM_BELOW_START: 'O km final não pode ser menor que o km inicial.',
  END_BEFORE_START: 'O fim do turno não pode ser antes do início.',
  INVALID_DURATION: 'A duração precisa ser maior que zero.',
  INVALID_PLATFORM: 'Plataforma desconhecida.',
  DUPLICATE_PLATFORM: 'A mesma plataforma foi informada mais de uma vez.',
  NO_PLATFORMS: 'Escolha pelo menos uma plataforma.',
  DESCRIPTION_TOO_LONG: `A descrição pode ter no máximo ${MAX_DESCRIPTION_LENGTH} caracteres.`,
};

export class RecordError extends Error {
  readonly code: RecordErrorCode;

  constructor(code: RecordErrorCode) {
    super(MESSAGES[code]);
    this.name = 'RecordError';
    this.code = code;
  }
}
