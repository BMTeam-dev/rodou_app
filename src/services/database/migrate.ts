import type { DatabaseConnection } from './types';

export type Migration = {
  version: number;
  statements: string[];
};

// A versão do esquema fica no próprio arquivo do banco (`PRAGMA
// user_version`), sem tabela extra. Cada migração roda numa transação junto
// com a troca de versão: se o app fechar no meio, nada fica pela metade e a
// migração roda de novo na próxima abertura.
export async function runMigrations(db: DatabaseConnection, migrations: Migration[]): Promise<number> {
  const [row] = await db.execute('PRAGMA user_version');
  let current = Number(row?.user_version ?? 0);

  const pending = [...migrations].sort((a, b) => a.version - b.version).filter(m => m.version > current);

  for (const migration of pending) {
    if (!Number.isInteger(migration.version) || migration.version !== current + 1) {
      throw new Error(`Migração fora de sequência: esperava a ${current + 1}, veio a ${migration.version}`);
    }
    await db.transaction(async tx => {
      for (const statement of migration.statements) {
        await tx.execute(statement);
      }
      // PRAGMA não aceita parâmetro (`?`); a versão vem do código e foi
      // validada como inteiro acima.
      await tx.execute(`PRAGMA user_version = ${migration.version}`);
    });
    current = migration.version;
  }

  return current;
}
