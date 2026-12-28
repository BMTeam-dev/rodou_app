import { isValidLocalDate } from '../../shared/calendar';
import type { SqlValue } from './types';
import { assertConfigPlatforms } from './validation';

// Backup em arquivo JSON (F8, formato de docs/06). As chaves são os nomes
// das colunas do banco (migração 001), para exportar e importar sem tradução.
//
// `versao_schema` é a versão do FORMATO do backup, não o número da última
// migração: muda só quando uma migração muda o que vai no arquivo. Ao mudar,
// suba aqui e trate a versão anterior em `parseBackup`, convertendo-a.
export const BACKUP_SCHEMA_VERSION = 1;
export const BACKUP_APP = 'rodou';

type BaseKind = 'text' | 'integer' | 'date' | 'datetime';
type ColumnKind = BaseKind | `${BaseKind}?`;
type Columns = Readonly<Record<string, ColumnKind>>;

// O que vai no arquivo por tabela. A validação aqui confere a forma (campo
// presente e do tipo certo) e o que o banco não tem como conferir: datas que
// existem, as plataformas da configuração, o teto dos números e se os campos
// de um turno batem entre si. As outras regras de valor (enum, faixa) ficam
// com os CHECK do banco, na importação.
export const CONFIG_COLUMNS: Columns = {
  tipo_veiculo: 'text',
  combustivel: 'text',
  consumo_medio_decimos: 'integer',
  preco_combustivel_centavos: 'integer',
  custo_fixo_mensal_centavos: 'integer',
  dias_planejados_mes: 'integer?',
  meta_mensal_centavos: 'integer?',
  onboarding_concluido: 'integer',
  criado_em: 'datetime',
  atualizado_em: 'datetime',
};

export const SHIFT_COLUMNS: Columns = {
  id: 'text',
  data: 'date',
  tipo_registro: 'text',
  inicio: 'datetime?',
  fim: 'datetime?',
  duracao_minutos: 'integer?',
  km_inicial: 'integer?',
  km_final: 'integer?',
  km_rodados: 'integer?',
  preco_combustivel_snapshot_centavos: 'integer?',
  consumo_snapshot_decimos: 'integer?',
  custo_combustivel_centavos: 'integer?',
  criado_em: 'datetime',
  atualizado_em: 'datetime',
};

export const EARNING_COLUMNS: Columns = {
  id: 'text',
  plataforma: 'text',
  valor_centavos: 'integer',
};

export const REFUEL_COLUMNS: Columns = {
  id: 'text',
  data: 'date',
  valor_centavos: 'integer',
  quantidade_centesimos: 'integer',
  km_odometro: 'integer?',
  criado_em: 'datetime',
};

export const EXPENSE_COLUMNS: Columns = {
  id: 'text',
  data: 'date',
  categoria: 'text',
  valor_centavos: 'integer',
  descricao: 'text?',
  criado_em: 'datetime',
};

export type BackupRow = Record<string, SqlValue>;

// As duas listas aninhadas: as plataformas da configuração (no banco, um
// texto JSON) e os ganhos de cada turno (no banco, outra tabela).
export type BackupConfig = { [column: string]: SqlValue | string[]; plataformas: string[] };
export type BackupShift = { [column: string]: SqlValue | BackupRow[]; ganhos: BackupRow[] };

// O conteúdo do banco, sem o cabeçalho do arquivo.
export type BackupData = {
  configuracao: BackupConfig | null; // null antes do onboarding
  turnos: BackupShift[];
  abastecimentos: BackupRow[];
  despesas: BackupRow[];
};

export type BackupFile = BackupData & {
  app: typeof BACKUP_APP;
  versao_schema: number;
  exportado_em: string;
};

export function buildBackup(data: BackupData, exportedAt: string): BackupFile {
  return { app: BACKUP_APP, versao_schema: BACKUP_SCHEMA_VERSION, exportado_em: exportedAt, ...data };
}

// Mensagens curtas, na linguagem do motorista (docs/05): o arquivo ruim é
// recusado sem apagar nada (docs/09).
export type BackupErrorCode =
  | 'NOT_JSON'
  | 'NOT_RODOU'
  | 'TOO_LARGE'
  | 'NEWER_VERSION'
  | 'UNSUPPORTED_VERSION'
  | 'INVALID';

const MESSAGES: Record<BackupErrorCode, string> = {
  NOT_JSON: 'Este arquivo não é um backup do Rodou.',
  NOT_RODOU: 'Este arquivo não é um backup do Rodou.',
  TOO_LARGE: 'Este arquivo é grande demais para ser um backup do Rodou.',
  NEWER_VERSION: 'Este backup veio de uma versão mais nova do app. Atualize o Rodou e tente de novo.',
  UNSUPPORTED_VERSION: 'Este backup é de uma versão do app que não dá mais para importar.',
  INVALID: 'O arquivo de backup está corrompido ou incompleto. Nada foi alterado.',
};

export class BackupError extends Error {
  readonly code: BackupErrorCode;

  constructor(code: BackupErrorCode) {
    super(MESSAGES[code]);
    this.name = 'BackupError';
    this.code = code;
  }
}

// Teto de qualquer número do arquivo, acima do que os campos do app deixam
// digitar. Sem ele, um valor gigante entra no banco e estoura os cálculos do
// dia (`divideRounded` exige inteiros exatos): a tela nunca mais abre, nem
// para excluir o registro.
export const MAX_BACKUP_NUMBER = 100_000_000_000;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function matches(kind: ColumnKind, value: unknown): boolean {
  const optional = kind.endsWith('?');
  if (value === null) {
    return optional;
  }
  switch (kind.replace('?', '') as BaseKind) {
    case 'integer':
      // STRICT recusaria 10.5 numa coluna INTEGER; aqui a mensagem fica clara.
      return Number.isInteger(value) && Math.abs(value as number) <= MAX_BACKUP_NUMBER;
    case 'date':
      return typeof value === 'string' && isValidLocalDate(value);
    case 'datetime':
      return typeof value === 'string' && isLocalDateTime(value);
    case 'text':
      return typeof value === 'string';
  }
}

// O formato de toLocalIsoDateTime. A data é conferida à parte porque o
// `Date` aceita 30 de fevereiro e empurra para março.
function isLocalDateTime(value: string): boolean {
  return (
    /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d:[0-5]\d[+-]\d{2}:\d{2}$/.test(value) &&
    isValidLocalDate(value.slice(0, 10))
  );
}

function configPlatforms(value: unknown): string[] {
  if (!Array.isArray(value) || !value.every(platform => typeof platform === 'string')) {
    throw new BackupError('INVALID');
  }
  try {
    assertConfigPlatforms(value);
  } catch {
    throw new BackupError('INVALID');
  }
  return value;
}

function row(value: unknown, columns: Columns): BackupRow {
  if (!isObject(value)) {
    throw new BackupError('INVALID');
  }
  const result: BackupRow = {};
  for (const [column, kind] of Object.entries(columns)) {
    const cell = value[column] === undefined ? null : value[column];
    if (!matches(kind, cell)) {
      throw new BackupError('INVALID');
    }
    result[column] = cell as SqlValue;
  }
  return result;
}

function rows(value: unknown, columns: Columns): BackupRow[] {
  if (!Array.isArray(value)) {
    throw new BackupError('INVALID');
  }
  return value.map(item => row(item, columns));
}

// O repositório deriva dia, km rodados e duração do início e do fim
// (shiftRepository), então num backup de verdade eles sempre batem. O custo
// de combustível não é conferido: se a fórmula mudar, os backups antigos
// continuam valendo com a conta da época (F2.3).
function isCoherentShift(shift: BackupRow, earningsCount: number): boolean {
  if (shift.tipo_registro !== 'ao_vivo') {
    return true;
  }
  if (typeof shift.inicio !== 'string' || shift.inicio.slice(0, 10) !== shift.data) {
    return false;
  }
  if (shift.fim === null) {
    return (
      earningsCount === 0 &&
      shift.km_final === null &&
      shift.km_rodados === null &&
      shift.duracao_minutos === null &&
      shift.custo_combustivel_centavos === null
    );
  }
  const elapsedMs = new Date(shift.fim).getTime() - new Date(shift.inicio).getTime();
  return (
    elapsedMs >= 0 &&
    shift.duracao_minutos === Math.floor(elapsedMs / 60000) &&
    shift.km_final !== null &&
    shift.km_rodados === Number(shift.km_final) - Number(shift.km_inicial)
  );
}

// Lê e confere o arquivo inteiro antes de qualquer gravação: um arquivo
// ruim é recusado com o banco intacto (docs/09).
export function parseBackup(text: string): BackupFile {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new BackupError('NOT_JSON');
  }
  if (!isObject(json) || json.app !== BACKUP_APP) {
    throw new BackupError('NOT_RODOU');
  }
  const version = json.versao_schema;
  if (!Number.isInteger(version)) {
    throw new BackupError('INVALID');
  }
  if ((version as number) > BACKUP_SCHEMA_VERSION) {
    throw new BackupError('NEWER_VERSION');
  }
  if (version !== BACKUP_SCHEMA_VERSION) {
    throw new BackupError('UNSUPPORTED_VERSION');
  }
  const exportedAt = json.exportado_em;
  if (typeof exportedAt !== 'string' || !isLocalDateTime(exportedAt)) {
    throw new BackupError('INVALID');
  }

  let configuracao: BackupConfig | null = null;
  if (json.configuracao !== null) {
    const config = json.configuracao;
    if (!isObject(config)) {
      throw new BackupError('INVALID');
    }
    configuracao = { ...row(config, CONFIG_COLUMNS), plataformas: configPlatforms(config.plataformas) };
  }

  if (!Array.isArray(json.turnos)) {
    throw new BackupError('INVALID');
  }
  const turnos = json.turnos.map(shift => {
    if (!isObject(shift)) {
      throw new BackupError('INVALID');
    }
    const columns = row(shift, SHIFT_COLUMNS);
    const ganhos = rows(shift.ganhos, EARNING_COLUMNS);
    if (!isCoherentShift(columns, ganhos.length)) {
      throw new BackupError('INVALID');
    }
    return { ...columns, ganhos };
  });

  return {
    app: BACKUP_APP,
    versao_schema: BACKUP_SCHEMA_VERSION,
    exportado_em: exportedAt,
    configuracao,
    turnos,
    abastecimentos: rows(json.abastecimentos, REFUEL_COLUMNS),
    despesas: rows(json.despesas, EXPENSE_COLUMNS),
  };
}
