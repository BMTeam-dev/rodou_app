import { runMigrations } from './migrate';
import { migrations } from './migrations';
import type { DatabaseConnection } from './types';

// Separado de database.service.ts para os testes usarem sem importar a
// op-sqlite (nativa, não existe no Jest).
export async function initializeDatabase(db: DatabaseConnection): Promise<DatabaseConnection> {
  // O SQLite vem com chave estrangeira DESLIGADA e a opção vale por conexão,
  // não fica salva no arquivo. Sem isto, excluir um turno deixaria os ganhos
  // dele órfãos (a cascata de docs/06 não roda).
  await db.execute('PRAGMA foreign_keys = ON');
  await runMigrations(db, migrations);
  return db;
}
