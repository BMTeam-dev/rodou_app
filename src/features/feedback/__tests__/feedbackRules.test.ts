import { FEEDBACK_SUBJECT, feedbackBody, feedbackMailto } from '../feedbackRules';

describe('Sugerir melhoria (C16)', () => {
  it('corpo em branco para escrever, com a versão do app e do Android no fim', () => {
    expect(feedbackBody('1.0.0', '17')).toBe('\n\n\n---\nVersão do app: 1.0.0\nAndroid 17');
    expect(feedbackBody('1.0.0', null)).toBe('\n\n\n---\nVersão do app: 1.0.0\nAndroid');
  });

  it('mailto com assunto e corpo codificados', () => {
    const url = feedbackMailto('sugestoes@example.com', '1.0.0', '17');
    expect(url.startsWith('mailto:sugestoes@example.com?subject=')).toBe(true);
    const query = new URLSearchParams(url.slice(url.indexOf('?') + 1));
    expect(query.get('subject')).toBe(FEEDBACK_SUBJECT);
    expect(query.get('body')).toBe(feedbackBody('1.0.0', '17'));
  });
});
