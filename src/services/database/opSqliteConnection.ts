import { open } from '@op-engineering/op-sqlite';
import type { DatabaseConnection, SqlRow } from './types';

export function openOpSqliteConnection(name: string): DatabaseConnection {
  const db = open({ name });

  return {
    execute: async (sql, params) => (await db.execute(sql, params)).rows as SqlRow[],

    // A op-sqlite não devolve o valor da função de transação; ele é guardado
    // aqui para o chamador receber o resultado (ex: o id de um turno criado).
    transaction: async fn => {
      let result: Awaited<ReturnType<typeof fn>> | undefined;
      await db.transaction(async tx => {
        result = await fn({
          execute: async (sql, params) => (await tx.execute(sql, params)).rows as SqlRow[],
        });
      });
      return result as Awaited<ReturnType<typeof fn>>;
    },

    close: () => db.close(),
  };
}
