import type { BackupFile } from '../../../services/database/backupFormat';
import { backupSummary, canRestore } from '../backupRules';

const file = (overrides: Partial<BackupFile> = {}): BackupFile => ({
  app: 'rodou',
  versao_schema: 1,
  exportado_em: '2026-12-21T18:00:00-03:00',
  configuracao: { plataformas: ['uber'] },
  turnos: [{ ganhos: [] }, { ganhos: [] }],
  abastecimentos: [{}],
  despesas: [],
  ...overrides,
});

describe('importação de backup', () => {
  it('resume a data e o que o backup tem, no singular e no plural', () => {
    expect(backupSummary(file())).toBe('Backup de 21/12/2026: 2 turnos, 1 abastecimento e 0 despesas.');
  });

  it('recusa backup sem configuração', () => {
    expect(canRestore(file())).toBe(true);
    expect(canRestore(file({ configuracao: null }))).toBe(false);
  });
});
