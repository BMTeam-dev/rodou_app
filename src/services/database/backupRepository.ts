import {
  BackupError,
  CONFIG_COLUMNS,
  EARNING_COLUMNS,
  EXPENSE_COLUMNS,
  REFUEL_COLUMNS,
  SHIFT_COLUMNS,
  type BackupData,
  type BackupRow,
} from './backupFormat';
import type { DatabaseConnection, SqlExecutor, SqlRow, SqlValue } from './types';

const pick = (source: SqlRow, columns: Readonly<Record<string, unknown>>): BackupRow =>
  Object.fromEntries(Object.keys(columns).map(column => [column, source[column] ?? null]));

async function insert(tx: SqlExecutor, table: string, values: BackupRow) {
  const columns = Object.keys(values);
  await tx.execute(
    `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
    columns.map(column => values[column] as SqlValue),
  );
}

// CHECK, UNIQUE, NOT NULL e FOREIGN KEY ("... constraint failed") ou tipo
// errado numa tabela STRICT ("cannot store REAL value in INTEGER column").
const isRefusedValue = (error: unknown) => /constraint failed|cannot store/i.test(String(error));

// Backup (F8): lê o banco inteiro e troca tudo pelo conteúdo de um backup.
// O formato e a validação estão em backupFormat.ts.
export function createBackupRepository(db: DatabaseConnection) {
  return {
    // Tudo, na ordem em que o app lista (por data e horário), para o arquivo
    // sair igual a cada exportação dos mesmos dados.
    // Numa transação, para nenhuma gravação cair entre uma tabela e outra.
    dump(): Promise<BackupData> {
      return db.transaction(async tx => {
        const [configRow] = await tx.execute('SELECT * FROM configuracao WHERE id = 1');
        const shifts = await tx.execute('SELECT * FROM turno ORDER BY data, COALESCE(inicio, criado_em), criado_em, id');
        // Na ordem de gravação, a mesma em que o app mostra os ganhos (rowid,
        // como em shiftRepository): reimportar na mesma ordem refaz os rowid
        // na mesma sequência.
        const earnings = await tx.execute('SELECT * FROM ganho_plataforma ORDER BY rowid');
        const refuels = await tx.execute('SELECT * FROM abastecimento ORDER BY data, criado_em, id');
        const expenses = await tx.execute('SELECT * FROM despesa ORDER BY data, criado_em, id');

        const earningsByShift = new Map<string, BackupRow[]>();
        for (const earning of earnings) {
          const list = earningsByShift.get(earning.turno_id as string) ?? [];
          list.push(pick(earning, EARNING_COLUMNS));
          earningsByShift.set(earning.turno_id as string, list);
        }

        return {
          configuracao: configRow
            ? { ...pick(configRow, CONFIG_COLUMNS), plataformas: JSON.parse(configRow.plataformas as string) }
            : null,
          turnos: shifts.map(shift => ({
            ...pick(shift, SHIFT_COLUMNS),
            ganhos: earningsByShift.get(shift.id as string) ?? [],
          })),
          abastecimentos: refuels.map(refuel => pick(refuel, REFUEL_COLUMNS)),
          despesas: expenses.map(expense => pick(expense, EXPENSE_COLUMNS)),
        };
      });
    },

    // Apaga e grava tudo numa transação só: se qualquer linha for recusada
    // pelos CHECK do banco, nada muda (docs/09, "rejeitado sem apagar os
    // dados atuais").
    async replaceAll(data: BackupData): Promise<void> {
      try {
        await db.transaction(async tx => {
          await tx.execute('DELETE FROM ganho_plataforma');
          await tx.execute('DELETE FROM turno');
          await tx.execute('DELETE FROM abastecimento');
          await tx.execute('DELETE FROM despesa');
          await tx.execute('DELETE FROM configuracao');

          if (data.configuracao) {
            const { plataformas, ...config } = data.configuracao;
            await insert(tx, 'configuracao', { id: 1, ...(config as BackupRow), plataformas: JSON.stringify(plataformas) });
          }
          for (const { ganhos, ...columns } of data.turnos) {
            const shift = columns as BackupRow;
            await insert(tx, 'turno', shift);
            for (const earning of ganhos) {
              await insert(tx, 'ganho_plataforma', { ...earning, turno_id: shift.id });
            }
          }
          for (const refuel of data.abastecimentos) {
            await insert(tx, 'abastecimento', refuel);
          }
          for (const expense of data.despesas) {
            await insert(tx, 'despesa', expense);
          }
        });
      } catch (error) {
        // O arquivo tem um valor que o app não aceita. Qualquer outra falha
        // (sem espaço, banco inacessível) não é culpa dele e segue como veio:
        // chamar o arquivo de corrompido faria a pessoa jogar fora um backup
        // bom.
        throw isRefusedValue(error) ? new BackupError('INVALID') : error;
      }
    },
  };
}
