import type { ProFeature } from '../../services/analytics/analytics.service';

// Card "Em breve" (F7): os recursos Pro de docs/03, na mesma ordem. Sem
// preço nem "assine": não existe compra no MVP (docs/09) e o preço está
// pendente (P2).

export type ProFeatureCard = {
  feature: ProFeature;
  title: string;
  description: string;
  icon: string;
};

export const PRO_FEATURE_CARDS: ReadonlyArray<ProFeatureCard> = [
  {
    feature: 'relatorios',
    title: 'Relatórios',
    description: 'Seu lucro por semana, mês e ano, em gráficos.',
    icon: 'chart-bar',
  },
  {
    feature: 'comparacao_plataformas',
    title: 'Comparação entre plataformas',
    description: 'Qual app paga melhor por hora e por km.',
    icon: 'scale-balance',
  },
  {
    feature: 'exportar_pdf',
    title: 'Exportar PDF',
    description: 'Um resumo do mês para guardar ou mostrar.',
    icon: 'file-pdf-box',
  },
  {
    feature: 'backup_nuvem',
    title: 'Backup na nuvem',
    description: 'Seus dados guardados mesmo se trocar de celular.',
    icon: 'cloud-upload-outline',
  },
];

// O evento sai uma vez por recurso em cada aparelho: um segundo toque não
// conta de novo para a métrica de H4 (docs/09).
export function shouldRegisterWant(wanted: ReadonlyArray<ProFeature>, feature: ProFeature): boolean {
  return !wanted.includes(feature);
}
