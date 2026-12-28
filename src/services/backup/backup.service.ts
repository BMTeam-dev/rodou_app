import { CachesDirectoryPath, readDir, readFile, stat, unlink, writeFile } from '@dr.pogodin/react-native-fs';
import { errorCodes, isErrorWithCode, keepLocalCopy, pick, types } from '@react-native-documents/picker';
import Share from 'react-native-share';
import { BackupError, buildBackup, parseBackup, type BackupFile } from '../database/backupFormat';
import { getRepositories } from '../database/database.service';
import { today } from '../../shared/calendar';
import { toLocalIsoDateTime } from '../../shared/localDateTime';

// Arquivos do backup (F8, fluxo 7): gravar e compartilhar, escolher e ler.
// O formato e a validação ficam em database/backupFormat.ts; aqui só entra
// o que fala com o Android.

export const backupFileName = (date: string) => `rodou-backup-${date}.json`;

// Anos de registros dão poucos MB. O arquivo é lido inteiro na memória, e um
// vídeo escolhido por engano fecharia o app por falta dela.
export const MAX_BACKUP_BYTES = 20 * 1024 * 1024;

const EXPORT_NAME = /^rodou-backup-\d{4}-\d{2}-\d{2}\.json$/;
// Tempo para o app escolhido no compartilhamento terminar de ler o arquivo.
const EXPORT_LIFETIME_MS = 60 * 60 * 1000;

// Erro de arquivo só com o código (ENOENT...): a mensagem original traz o
// caminho com o nome do arquivo, que a pessoa pode ter trocado pelo próprio
// nome, e ela iria para o Crashlytics (RG6, docs/11).
function fileError(step: string, error?: unknown): Error {
  const code = (error as { code?: unknown } | null | undefined)?.code;
  return new Error(typeof code === 'string' ? `${step} (${code})` : step);
}

// Apaga do cache os backups já compartilhados: são todos os ganhos e gastos
// em texto puro. Não dá para apagar logo depois do Share.open, porque o app de
// destino ainda pode estar lendo; por isso é ao abrir o app e ao exportar.
// Falhar aqui não atrapalha ninguém: a próxima limpeza tenta de novo.
export async function removeOldExports(now: number = Date.now()): Promise<void> {
  try {
    const old = (await readDir(CachesDirectoryPath)).filter(
      item => EXPORT_NAME.test(item.name) && now - (item.mtime?.getTime() ?? 0) > EXPORT_LIFETIME_MS,
    );
    await Promise.all(old.map(item => unlink(item.path)));
  } catch {
    // ver acima
  }
}

// Grava no cache do app (privado, sem permissão de armazenamento) e abre o
// seletor de compartilhamento do Android com o arquivo.
export async function exportBackup(): Promise<void> {
  await removeOldExports();
  const { backup } = await getRepositories();
  const file = buildBackup(await backup.dump(), toLocalIsoDateTime(new Date()));
  const name = backupFileName(today());
  const path = `${CachesDirectoryPath}/${name}`;
  try {
    await writeFile(path, JSON.stringify(file, null, 2), 'utf8');
  } catch (error) {
    throw fileError('Gravação do backup falhou', error);
  }
  try {
    // failOnCancel: false: fechar o seletor sem escolher nada não é erro.
    await Share.open({ url: `file://${path}`, type: 'application/json', filename: name, failOnCancel: false });
  } catch (error) {
    throw fileError('Compartilhamento do backup falhou', error);
  }
}

// O seletor devolve um content://; a cópia local é um arquivo comum que o fs
// lê.
async function copyToCache(uri: string, name: string | null): Promise<string> {
  let copy;
  try {
    [copy] = await keepLocalCopy({
      files: [{ uri, fileName: name ?? 'backup.json' }],
      destination: 'cachesDirectory',
    });
  } catch (error) {
    throw fileError('Cópia do backup falhou', error);
  }
  if (copy.status !== 'success') {
    throw fileError('Cópia do backup falhou');
  }
  return decodeURIComponent(copy.localUri.replace(/^file:\/\//, ''));
}

async function readCopy(path: string): Promise<string> {
  try {
    // De novo, porque o tamanho informado pelo seletor pode vir vazio.
    if ((await stat(path)).size > MAX_BACKUP_BYTES) {
      throw new BackupError('TOO_LARGE');
    }
    return await readFile(path, 'utf8');
  } catch (error) {
    throw error instanceof BackupError ? error : fileError('Leitura do backup falhou', error);
  } finally {
    // A cópia fica numa pasta só dela, criada pelo keepLocalCopy.
    await unlink(path.slice(0, path.lastIndexOf('/'))).catch(() => undefined);
  }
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
  if ((picked.size ?? 0) > MAX_BACKUP_BYTES) {
    throw new BackupError('TOO_LARGE');
  }
  return parseBackup(await readCopy(await copyToCache(picked.uri, picked.name)));
}

export async function restoreBackup(file: BackupFile): Promise<void> {
  const { backup } = await getRepositories();
  await backup.replaceAll(file);
}
