import { createMMKV } from 'react-native-mmkv';
import { Storage } from 'redux-persist';

// react-native-mmkv v4 usa a factory `createMMKV()` (arquitetura Nitro
// Modules) em vez do antigo `new MMKV()`. O `id` leva o nome do app pra não
// colidir com outra instância MMKV no mesmo processo. Mudar o `id` depois do
// lançamento faz todo mundo "perder" o que estava salvo (volta ao onboarding).
export const MMKVStorage = createMMKV({
  id: 'rodou-redux-storage-v1',
});

export const reduxStorage: Storage = {
  setItem: (key, value) => {
    MMKVStorage.set(key, value);
    return Promise.resolve(true);
  },
  getItem: key => {
    const value = MMKVStorage.getString(key);
    return Promise.resolve(value);
  },
  removeItem: key => {
    MMKVStorage.remove(key);
    return Promise.resolve();
  },
};
