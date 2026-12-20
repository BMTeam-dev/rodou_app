import { initializeDatabase } from './initializeDatabase';
import { openOpSqliteConnection } from './opSqliteConnection';
import type { DatabaseConnection } from './types';

const DATABASE_NAME = 'rodou.db';

let databasePromise: Promise<DatabaseConnection> | null = null;

// Uma conexão só para o app inteiro, aberta e migrada na primeira chamada.
// Se a abertura falhar, a próxima chamada tenta de novo.
export function getDatabase(): Promise<DatabaseConnection> {
  if (!databasePromise) {
    databasePromise = initializeDatabase(openOpSqliteConnection(DATABASE_NAME)).catch(error => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}
