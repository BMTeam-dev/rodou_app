/// <reference types="node" />
import type { DatabaseConnection, SqlExecutor, SqlRow } from '../types';

// Conexão para os testes (Jest roda no Node, onde a op-sqlite nativa não
// existe). Carregado por `process.getBuiltinModule` porque o resolvedor do
// Jest 29 não reconhece o módulo `node:sqlite`.
export function openNodeSqliteConnection(): DatabaseConnection {
  const { DatabaseSync } = process.getBuiltinModule('node:sqlite') as typeof import('node:sqlite');
  const db = new DatabaseSync(':memory:');

  const executor: SqlExecutor = {
    execute: async (sql, params = []) => db.prepare(sql).all(...params) as SqlRow[],
  };

  return {
    ...executor,
    transaction: async fn => {
      db.exec('BEGIN');
      try {
        const result = await fn(executor);
        db.exec('COMMIT');
        return result;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    close: () => db.close(),
  };
}
