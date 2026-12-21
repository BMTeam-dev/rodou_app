// "Sugerir melhoria" (F7, C16), sem tela nem Linking.

export const FEEDBACK_SUBJECT = 'Sugestão para o Rodou';

// O corpo começa vazio, para a pessoa escrever, e leva no fim só a versão
// do app e do Android: ajudam a entender a sugestão e não são dado pessoal
// nem valor do app. A pessoa vê tudo antes de enviar e pode apagar.
export function feedbackBody(appVersion: string, androidRelease: string | null): string {
  const device = androidRelease ? `Android ${androidRelease}` : 'Android';
  return `\n\n\n---\nVersão do app: ${appVersion}\n${device}`;
}

export function feedbackMailto(email: string, appVersion: string, androidRelease: string | null): string {
  const subject = encodeURIComponent(FEEDBACK_SUBJECT);
  const body = encodeURIComponent(feedbackBody(appVersion, androidRelease));
  return `mailto:${email}?subject=${subject}&body=${body}`;
}
