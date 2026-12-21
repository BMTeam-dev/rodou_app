import { createBackupRepository } from './backupRepository';
import { createConfigRepository } from './configRepository';
import { createExpenseRepository } from './expenseRepository';
import { createRefuelRepository } from './refuelRepository';
import { createShiftRepository } from './shiftRepository';
import type { DatabaseConnection } from './types';

// `now` é injetável para os testes fixarem `criado_em`/`atualizado_em`.
export function createRepositories(db: DatabaseConnection, now: () => Date = () => new Date()) {
  return {
    config: createConfigRepository(db, now),
    shifts: createShiftRepository(db, now),
    refuels: createRefuelRepository(db, now),
    expenses: createExpenseRepository(db, now),
    backup: createBackupRepository(db),
  };
}

export type Repositories = ReturnType<typeof createRepositories>;
