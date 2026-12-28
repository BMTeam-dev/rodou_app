import { initializeDatabase } from './initializeDatabase';
import { openOpSqliteConnection } from './opSqliteConnection';
import { createRepositories, type Repositories } from './repositories';
import { serializeConnection } from './serializeConnection';
import type { DatabaseConnection } from './types';

const DATABASE_NAME = 'rodou.db';

let databasePromise: Promise<DatabaseConnection> | null = null;

// Uma conexão só para o app inteiro, aberta e migrada na primeira chamada.
// Se a abertura falhar, a próxima chamada tenta de novo.
export function getDatabase(): Promise<DatabaseConnection> {
  if (!databasePromise) {
    databasePromise = initializeDatabase(serializeConnection(openOpSqliteConnection(DATABASE_NAME))).catch(error => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}

let repositoriesPromise: Promise<Repositories> | null = null;

// O que as telas (por meio dos hooks das features) usam para ler e gravar.
export function getRepositories(): Promise<Repositories> {
  if (!repositoriesPromise) {
    repositoriesPromise = getDatabase()
      .then(db => createRepositories(db))
      .catch(error => {
        repositoriesPromise = null;
        throw error;
      });
  }
  return repositoriesPromise;
}
