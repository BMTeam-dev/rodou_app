import type { Migration } from '../migrate';
import { migration001 } from './001_initial';

// Nunca edite uma migração já publicada: o aparelho que já rodou a versão N
// não roda a N de novo. Mudança de esquema = migração nova no fim da lista.
export const migrations: Migration[] = [migration001];
