import { readDir, readFile, stat, unlink, writeFile } from '@dr.pogodin/react-native-fs';
import { keepLocalCopy, pick } from '@react-native-documents/picker';
import Share from 'react-native-share';
import { exportBackup, MAX_BACKUP_BYTES, pickBackup, removeOldExports } from '../backup.service';

jest.mock('@dr.pogodin/react-native-fs', () => ({
  CachesDirectoryPath: '/cache',
  readDir: jest.fn(),
  readFile: jest.fn(),
  stat: jest.fn(),
  unlink: jest.fn(),
  writeFile: jest.fn(),
}));
jest.mock('@react-native-documents/picker', () => ({
  errorCodes: { OPERATION_CANCELED: 'OPERATION_CANCELED' },
  isErrorWithCode: () => true,
  keepLocalCopy: jest.fn(),
  pick: jest.fn(),
  types: { allFiles: '*/*' },
}));
jest.mock('react-native-share', () => ({ __esModule: true, default: { open: jest.fn() } }));
jest.mock('../../database/database.service', () => ({
  getRepositories: async () => ({
    backup: { dump: async () => ({ configuracao: null, turnos: [], abastecimentos: [], despesas: [] }) },
  }),
}));

const mock = (fn: unknown) => fn as jest.Mock;
const VALID = JSON.stringify({
  app: 'rodou',
  versao_schema: 1,
  exportado_em: '2026-12-20T12:00:00-03:00',
  configuracao: null,
  turnos: [],
  abastecimentos: [],
  despesas: [],
});

beforeEach(() => {
  jest.resetAllMocks();
  mock(readDir).mockResolvedValue([]);
  mock(unlink).mockResolvedValue(undefined);
  mock(pick).mockResolvedValue([{ uri: 'content://x', name: 'Maria.json', size: 100 }]);
  mock(keepLocalCopy).mockResolvedValue([{ status: 'success', localUri: 'file:///cache/uuid/Maria%20S.json' }]);
  mock(stat).mockResolvedValue({ size: 100 });
  mock(readFile).mockResolvedValue(VALID);
});

describe('pickBackup', () => {
  it('lê a cópia e apaga a pasta dela', async () => {
    expect((await pickBackup())?.app).toBe('rodou');
    expect(readFile).toHaveBeenCalledWith('/cache/uuid/Maria S.json', 'utf8');
    expect(unlink).toHaveBeenCalledWith('/cache/uuid');
  });

  it('apaga a cópia também quando a leitura falha, e o erro não leva o nome do arquivo', async () => {
    mock(readFile).mockRejectedValue(Object.assign(new Error("open '/cache/uuid/Maria S.json'"), { code: 'ENOENT' }));
    await expect(pickBackup()).rejects.toThrow(/^Leitura do backup falhou \(ENOENT\)$/);
    expect(unlink).toHaveBeenCalledWith('/cache/uuid');
  });

  it('arquivo grande é recusado antes de copiar', async () => {
    mock(pick).mockResolvedValue([{ uri: 'content://x', name: 'video.mp4', size: MAX_BACKUP_BYTES + 1 }]);
    await expect(pickBackup()).rejects.toMatchObject({ code: 'TOO_LARGE' });
    expect(keepLocalCopy).not.toHaveBeenCalled();
  });

  it('sem tamanho informado, confere a cópia antes de ler', async () => {
    mock(pick).mockResolvedValue([{ uri: 'content://x', name: null, size: null }]);
    mock(stat).mockResolvedValue({ size: MAX_BACKUP_BYTES + 1 });
    await expect(pickBackup()).rejects.toMatchObject({ code: 'TOO_LARGE' });
    expect(readFile).not.toHaveBeenCalled();
    expect(unlink).toHaveBeenCalledWith('/cache/uuid');
  });

  it('falha na cópia é registrada como cópia', async () => {
    mock(keepLocalCopy).mockResolvedValue([{ status: 'error', copyError: 'x' }]);
    await expect(pickBackup()).rejects.toThrow('Cópia do backup falhou');
  });
});

describe('exportBackup', () => {
  it('erro sem caminho nem nome do arquivo (docs/11)', async () => {
    mock(writeFile).mockRejectedValue(Object.assign(new Error("open '/cache/rodou-backup-2026-12-20.json'"), { code: 'ENOENT' }));
    await expect(exportBackup()).rejects.toThrow(/^Gravação do backup falhou \(ENOENT\)$/);
    mock(writeFile).mockResolvedValue(undefined);
    mock(Share.open).mockRejectedValue(new Error('/cache/rodou-backup-2026-12-20.json'));
    await expect(exportBackup()).rejects.toThrow(/^Compartilhamento do backup falhou$/);
  });
});

describe('removeOldExports', () => {
  it('apaga só os backups com mais de uma hora', async () => {
    const now = Date.UTC(2026, 11, 20, 12);
    const item = (name: string, minutesAgo: number) => ({
      name,
      path: `/cache/${name}`,
      mtime: new Date(now - minutesAgo * 60000),
    });
    mock(readDir).mockResolvedValue([
      item('rodou-backup-2026-12-18.json', 120),
      item('rodou-backup-2026-12-20.json', 10),
      item('outra-coisa.json', 120),
    ]);
    await removeOldExports(now);
    expect(mock(unlink).mock.calls).toEqual([['/cache/rodou-backup-2026-12-18.json']]);
  });

  it('nunca falha', async () => {
    mock(readDir).mockRejectedValue(new Error('x'));
    await expect(removeOldExports()).resolves.toBeUndefined();
  });
});
