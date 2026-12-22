import { persistedReducer, persistedSliceActions } from '../persistedSlice';

describe('persistedSlice', () => {
  it('guarda cada recurso pedido uma vez só (F7)', () => {
    let state = persistedReducer(undefined, { type: 'init' });
    expect(state.proFeaturesWanted).toEqual([]);
    state = persistedReducer(state, persistedSliceActions.markProFeatureWanted('relatorios'));
    state = persistedReducer(state, persistedSliceActions.markProFeatureWanted('backup_nuvem'));
    state = persistedReducer(state, persistedSliceActions.markProFeatureWanted('relatorios'));
    expect(state.proFeaturesWanted).toEqual(['relatorios', 'backup_nuvem']);
  });

  it('estatísticas de uso começam ligadas e guardam a escolha (C19)', () => {
    let state = persistedReducer(undefined, { type: 'init' });
    expect(state.analyticsEnabled).toBe(true);
    state = persistedReducer(state, persistedSliceActions.setAnalyticsEnabled(false));
    expect(state.analyticsEnabled).toBe(false);
  });
});
