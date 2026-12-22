import { CachesDirectoryPath, readFile, writeFile } from '@dr.pogodin/react-native-fs';
import { errorCodes, isErrorWithCode, keepLocalCopy, pick, types } from '@react-native-documents/picker';
import Share from 'react-native-share';
import { buildBackup, parseBackup, type BackupFile } from '../database/backupFormat';
import { getRepositories } from '../database/database.service';
import { today } from '../../shared/calendar';
import { toLocalIsoDateTime } from '../../shared/localDateTime';

// Arquivos do backup (F8, fluxo 7): gravar e compartilhar, escolher e ler.
// O formato e a validação ficam em database/backupFormat.ts; aqui só entra
// o que fala com o Android.

export const backupFileName = (date: string) => `rodou-backup-${date}.json`;

// Grava no cache do app (privado, sem permissão de armazenamento) e abre o
// seletor de compartilhamento do Android com o arquivo.
export async function exportBackup(): Promise<void> {
  const { backup } = await getRepositories();
  const file = buildBackup(await backup.dump(), toLocalIsoDateTime(new Date()));
  const name = backupFileName(today());
  const path = `${CachesDirectoryPath}/${name}`;
  await writeFile(path, JSON.stringify(file, null, 2), 'utf8');
  // failOnCancel: false: fechar o seletor sem escolher nada não é erro.
  await Share.open({ url: `file://${path}`, type: 'application/json', filename: name, failOnCancel: false });
}

// Erro de arquivo só com o código (ENOENT...): a mensagem original traz o
// caminho com o nome do arquivo, que a pessoa pode ter trocado pelo próprio
// nome, e ela iria para o Crashlytics (RG6, docs/11).
function fileError(step: string, error?: unknown): Error {
  const code = (error as { code?: unknown } | null | undefined)?.code;
  return new Error(typeof code === 'string' ? `${step} (${code})` : step);
}

// null = a pessoa fechou o seletor de arquivos.
export async function pickBackup(): Promise<BackupFile | null> {
  let picked;
  try {
    // Qualquer tipo de arquivo: recebido pelo WhatsApp ou pelo Drive, o JSON
    // às vezes chega como "application/octet-stream". O conteúdo é que
    // decide (parseBackup).
    [picked] = await pick({ type: [types.allFiles] });
  } catch (error) {
    if (isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED) {
      return null;
    }
    throw fileError('Seletor de backup falhou', error);
  }
  // O seletor devolve um content://; a cópia local é um arquivo comum que o
  // fs lê.
  let text: string;
  try {
    const [copy] = await keepLocalCopy({
      files: [{ uri: picked.uri, fileName: picked.name ?? 'backup.json' }],
      destination: 'cachesDirectory',
    });
    if (copy.status !== 'success') {
      throw fileError('Cópia do backup falhou');
    }
    text = await readFile(decodeURIComponent(copy.localUri.replace(/^file:\/\//, '')), 'utf8');
  } catch (error) {
    throw fileError('Leitura do backup falhou', error);
  }
  return parseBackup(text);
}

export async function restoreBackup(file: BackupFile): Promise<void> {
  const { backup } = await getRepositories();
  await backup.replaceAll(file);
}
