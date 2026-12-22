import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { ProFeature } from '../services/analytics/analytics.service';
import { PersistedSlice } from './types';

const initialState: PersistedSlice = {
  onboardingCompleted: false,
  proFeaturesWanted: [],
  analyticsEnabled: true,
};

export const persistedSlice = createSlice({
  name: 'persisted',
  initialState,
  reducers: {
    setOnboardingCompleted: (state: PersistedSlice, action: PayloadAction<boolean>) => {
      state.onboardingCompleted = action.payload;
    },
    markProFeatureWanted: (state: PersistedSlice, action: PayloadAction<ProFeature>) => {
      if (!state.proFeaturesWanted.includes(action.payload)) {
        state.proFeaturesWanted.push(action.payload);
      }
    },
    setAnalyticsEnabled: (state: PersistedSlice, action: PayloadAction<boolean>) => {
      state.analyticsEnabled = action.payload;
    },
    // Adicione um reducer aqui pra cada novo campo persistido - e lembre de
    // incluir o nome do campo na whitelist em store.ts, senão ele nunca sai
    // da memória (não sobrevive a fechar o app).
  },
});

export const persistedSliceActions = persistedSlice.actions;

export const persistedReducer = persistedSlice.reducer;
