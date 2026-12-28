import type { DatabaseConnection } from './types';

// A op-sqlite só põe transações na fila: um `execute` avulso roda na hora, na
// mesma conexão, e cairia DENTRO da transação de outra tela. Uma despesa
// salva durante a restauração de um backup sumiria no ROLLBACK, e uma leitura
// veria os dados pela metade. Aqui tudo passa pela mesma fila.
//
// Dentro de `transaction`, use sempre o `tx` recebido: chamar a conexão lá
// dentro esperaria a própria transação terminar, e ela nunca terminaria.
export function serializeConnection(db: DatabaseConnection): DatabaseConnection {
  let last: Promise<unknown> = Promise.resolve();

  const enqueue = <T>(task: () => Promise<T>): Promise<T> => {
    const result = last.then(task);
    // Uma falha é de quem chamou; a fila segue.
    last = result.catch(() => undefined);
    return result;
  };

  return {
    execute: (sql, params) => enqueue(() => db.execute(sql, params)),
    transaction: fn => enqueue(() => db.transaction(fn)),
    close: () => db.close(),
  };
}
