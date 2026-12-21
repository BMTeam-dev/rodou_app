import { useState } from 'react';
import { analyticsService, type ProFeature } from '../../services/analytics/analytics.service';
import { persistedSliceActions } from '../../redux/persistedSlice';
import { useAppDispatch, useAppSelector } from '../../redux/store';
import { shouldRegisterWant } from './proFeatures';

// "Quero!" do card "Em breve" (F7): registra o evento uma vez por recurso,
// guarda o pedido e mostra o agradecimento.
export function useComingSoon() {
  const dispatch = useAppDispatch();
  const wanted = useAppSelector(state => state.persisted.proFeaturesWanted);
  const [thanksVisible, setThanksVisible] = useState(false);

  const want = (feature: ProFeature) => {
    if (!shouldRegisterWant(wanted, feature)) {
      return;
    }
    analyticsService.logProFeatureWanted(feature);
    dispatch(persistedSliceActions.markProFeatureWanted(feature));
    setThanksVisible(true);
  };

  return {
    isWanted: (feature: ProFeature) => wanted.includes(feature),
    want,
    thanksVisible,
    hideThanks: () => setThanksVisible(false),
  };
}
