import { RecordError } from './errors';
import { PLATFORMS, type Platform, type PlatformEarning } from './models';

// O banco valida plataforma em ganho_plataforma (CHECK), mas não dentro da
// lista JSON da configuração; e um erro de CHECK do SQLite não diz qual
// regra quebrou. Por isso a validação também acontece aqui, antes de gravar.
function assertPlatforms(platforms: string[]): asserts platforms is Platform[] {
  if (platforms.some(p => !(PLATFORMS as readonly string[]).includes(p))) {
    throw new RecordError('INVALID_PLATFORM');
  }
  if (new Set(platforms).size !== platforms.length) {
    throw new RecordError('DUPLICATE_PLATFORM');
  }
}

export function assertConfigPlatforms(platforms: string[]): void {
  if (platforms.length === 0) {
    throw new RecordError('NO_PLATFORMS');
  }
  assertPlatforms(platforms);
}

// Lista vazia é aceita: F2.1 permite turno com faturamento zero.
export function assertEarnings(earnings: PlatformEarning[]): void {
  assertPlatforms(earnings.map(e => e.platform));
}

// SQLite conta caracteres (`length()`), o JavaScript conta unidades UTF-16:
// um emoji vale 1 lá e 2 aqui. O espalhamento conta como o SQLite.
export function characterCount(text: string): number {
  return [...text].length;
}
