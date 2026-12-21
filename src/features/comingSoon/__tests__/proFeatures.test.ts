import { PRO_FEATURE_CARDS, shouldRegisterWant } from '../proFeatures';

describe('card "Em breve" (F7)', () => {
  it('lista os quatro recursos de docs/03, na ordem', () => {
    expect(PRO_FEATURE_CARDS.map(card => card.feature)).toEqual([
      'relatorios',
      'comparacao_plataformas',
      'exportar_pdf',
      'backup_nuvem',
    ]);
  });

  it('não fala em preço nem em assinatura (sem compra no MVP)', () => {
    const texts = PRO_FEATURE_CARDS.map(card => `${card.title} ${card.description}`).join(' ');
    expect(texts).not.toMatch(/R\$|assin|pag(ar|ue)|compr/i);
  });

  it('o evento sai uma vez por recurso', () => {
    expect(shouldRegisterWant([], 'relatorios')).toBe(true);
    expect(shouldRegisterWant(['relatorios'], 'relatorios')).toBe(false);
    expect(shouldRegisterWant(['relatorios'], 'exportar_pdf')).toBe(true);
  });
});
