import { toLocalIsoDateTime } from '../../shared/localDateTime';
import { RecordError } from './errors';
import { MAX_DESCRIPTION_LENGTH, type Expense, type ExpenseCategory, type ExpenseInput, type LocalDate } from './models';
import type { DatabaseConnection, SqlRow } from './types';
import { characterCount } from './validation';

function toExpense(row: SqlRow): Expense {
  return {
    id: row.id as string,
    date: row.data as string,
    category: row.categoria as ExpenseCategory,
    amountCents: row.valor_centavos as number,
    description: row.descricao as string | null,
    createdAt: row.criado_em as string,
  };
}

// Descrição é opcional (F4): só espaços conta como não informada.
function normalizeDescription(description: string | null): string | null {
  const trimmed = description?.trim() ?? '';
  if (characterCount(trimmed) > MAX_DESCRIPTION_LENGTH) {
    throw new RecordError('DESCRIPTION_TOO_LONG');
  }
  return trimmed === '' ? null : trimmed;
}

export function createExpenseRepository(db: DatabaseConnection, now: () => Date = () => new Date()) {
  const getById = async (id: string): Promise<Expense> => {
    const [row] = await db.execute('SELECT * FROM despesa WHERE id = ?', [id]);
    if (!row) {
      throw new RecordError('NOT_FOUND');
    }
    return toExpense(row);
  };

  return {
    getById,

    async listByDateRange(from: LocalDate, to: LocalDate): Promise<Expense[]> {
      const rows = await db.execute('SELECT * FROM despesa WHERE data BETWEEN ? AND ? ORDER BY data, criado_em', [
        from,
        to,
      ]);
      return rows.map(toExpense);
    },

    async create(input: ExpenseInput): Promise<Expense> {
      const [row] = await db.execute(
        `INSERT INTO despesa (data, categoria, valor_centavos, descricao, criado_em)
         VALUES (?, ?, ?, ?, ?) RETURNING *`,
        [
          input.date,
          input.category,
          input.amountCents,
          normalizeDescription(input.description),
          toLocalIsoDateTime(now()),
        ],
      );
      return toExpense(row);
    },

    async update(id: string, input: ExpenseInput): Promise<Expense> {
      const [row] = await db.execute(
        `UPDATE despesa SET data = ?, categoria = ?, valor_centavos = ?, descricao = ?
         WHERE id = ? RETURNING *`,
        [input.date, input.category, input.amountCents, normalizeDescription(input.description), id],
      );
      if (!row) {
        throw new RecordError('NOT_FOUND');
      }
      return toExpense(row);
    },

    async remove(id: string): Promise<void> {
      const rows = await db.execute('DELETE FROM despesa WHERE id = ? RETURNING id', [id]);
      if (rows.length === 0) {
        throw new RecordError('NOT_FOUND');
      }
    },
  };
}

export type ExpenseRepository = ReturnType<typeof createExpenseRepository>;
