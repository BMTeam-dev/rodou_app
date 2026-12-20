// Contrato mínimo que o resto do app usa para falar com o SQLite. Existe para
// a op-sqlite (nativa, só roda no aparelho) poder ser trocada nos testes pelo
// `node:sqlite` do Node, rodando as MESMAS migrações e restrições.
export type SqlValue = string | number | null;

export type SqlRow = Record<string, SqlValue>;

export interface SqlExecutor {
  execute(sql: string, params?: SqlValue[]): Promise<SqlRow[]>;
}

export interface DatabaseConnection extends SqlExecutor {
  // Tudo dentro de `fn` é gravado junto ou nada é gravado.
  transaction<T>(fn: (tx: SqlExecutor) => Promise<T>): Promise<T>;
  close(): void;
}
