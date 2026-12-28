import { initializeDatabase } from '../initializeDatabase';
import { serializeConnection } from '../serializeConnection';
import { openNodeSqliteConnection } from '../testing/nodeSqliteConnection';
import type { DatabaseConnection } from '../types';

let db: DatabaseConnection;

beforeEach(async () => {
  db = await initializeDatabase(serializeConnection(openNodeSqliteConnection()));
});

afterEach(() => {
  db.close();
});

const INSERT =
  "INSERT INTO despesa (data, categoria, valor_centavos, criado_em) VALUES ('2026-12-20', 'outros', ?, 'x')";
const amounts = async () => (await db.execute('SELECT valor_centavos FROM despesa')).map(row => row.valor_centavos);

describe('serializeConnection', () => {
  it('uma gravação avulsa não some no rollback da transação de outra tela', async () => {
    const restore = db.transaction(async tx => {
      await tx.execute(INSERT, [1]);
      await new Promise<void>(resolve => setTimeout(resolve, 5));
      throw new Error('linha recusada');
    });
    const expense = db.execute(INSERT, [2]);
    const seen = amounts();
    await expect(restore).rejects.toThrow('linha recusada');
    await expense;
    expect(await seen).toEqual([2]);
  });

  it('uma falha não trava a fila', async () => {
    await expect(db.execute('SELECT * FROM nao_existe')).rejects.toThrow();
    expect(await amounts()).toEqual([]);
  });
});
