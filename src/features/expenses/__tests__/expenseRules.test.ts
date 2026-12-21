import { buildExpense, descriptionLength, expenseFormFrom, validateExpense } from '../expenseRules';

const valid = {
  date: '2026-12-20',
  amountCents: 2500,
  category: 'alimentacao' as const,
  description: '',
};

describe('validateExpense (F4)', () => {
  it('formulário válido, descrição opcional', () => {
    expect(validateExpense(valid, '2026-12-20')).toEqual({});
    expect(validateExpense({ ...valid, description: 'Almoço' }, '2026-12-20')).toEqual({});
  });

  it('valor obrigatório e maior que zero', () => {
    expect(validateExpense({ ...valid, amountCents: null }, '2026-12-20').amountCents).toBe(
      'Informe quanto você gastou.',
    );
    expect(validateExpense({ ...valid, amountCents: 0 }, '2026-12-20').amountCents).toBe(
      'Informe quanto você gastou.',
    );
  });

  it('categoria obrigatória', () => {
    expect(validateExpense({ ...valid, category: null }, '2026-12-20').category).toBe('Escolha a categoria.');
  });

  it('descrição de até 100 caracteres, contados como no SQLite e sem os espaços das pontas', () => {
    expect(validateExpense({ ...valid, description: 'a'.repeat(100) }, '2026-12-20')).toEqual({});
    expect(validateExpense({ ...valid, description: `  ${'a'.repeat(100)}  ` }, '2026-12-20')).toEqual({});
    expect(validateExpense({ ...valid, description: '🚗'.repeat(100) }, '2026-12-20')).toEqual({});
    expect(validateExpense({ ...valid, description: 'a'.repeat(101) }, '2026-12-20').description).toBe(
      'A descrição pode ter no máximo 100 caracteres.',
    );
  });

  it('dia obrigatório e não no futuro', () => {
    expect(validateExpense({ ...valid, date: null }, '2026-12-20').date).toBe('Escolha o dia.');
    expect(validateExpense({ ...valid, date: '2026-12-21' }, '2026-12-20').date).toBe(
      'O dia não pode ser depois de hoje.',
    );
  });
});

describe('descriptionLength', () => {
  it('conta emoji como 1 caractere', () => {
    expect(descriptionLength(' 🚗 ok ')).toBe(4);
  });
});

describe('buildExpense', () => {
  it('monta o registro com a descrição aparada', () => {
    expect(buildExpense({ ...valid, description: '  Almoço  ' })).toEqual({
      date: '2026-12-20',
      amountCents: 2500,
      category: 'alimentacao',
      description: 'Almoço',
    });
  });

  it('descrição só com espaços vira não informada', () => {
    expect(buildExpense({ ...valid, description: '   ' }).description).toBeNull();
  });

  it('recusa formulário incompleto', () => {
    expect(() => buildExpense({ ...valid, category: null })).toThrow();
  });
});

describe('expenseFormFrom', () => {
  it('preenche o formulário e volta igual pelo buildExpense', () => {
    const expense = {
      id: 'x',
      date: '2026-12-18',
      category: 'pedagio' as const,
      amountCents: 1290,
      description: null,
      createdAt: '2026-12-18T10:00:00-03:00',
    };
    const form = expenseFormFrom(expense);
    expect(form).toEqual({ date: '2026-12-18', amountCents: 1290, category: 'pedagio', description: '' });
    expect(buildExpense(form)).toEqual({ date: '2026-12-18', amountCents: 1290, category: 'pedagio', description: null });
  });
});
