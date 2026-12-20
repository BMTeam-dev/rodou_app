import { MD3DarkTheme } from 'react-native-paper';
import { colors } from './colors';

// Se o app é dark por padrão (fundo escuro em toda tela), parta de um tema
// MD3 dark de verdade (`MD3DarkTheme`) em vez de passar overrides parciais
// de `theme` só em componentes individuais - o Paper calcula vários tokens
// de cor inter-relacionados (ex: o "corte" no contorno atrás do rótulo
// flutuante de um TextInput outlined) a partir do tema inteiro, não só da
// cor isolada que você vê na tela. Overrides parciais deixam esses tokens
// interdependentes inconsistentes entre si.
export const paperTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: colors.brand.accent,
    onPrimary: colors.base.darkest,
    background: colors.base.darkest,
    surface: colors.base.darkest,
    onSurface: colors.auxiliary.white,
    onSurfaceVariant: colors.auxiliary.neutral,
    outline: colors.transparency.opaque,
    // Sem estes, chips e diálogos herdam o lilás do MD3DarkTheme, fora da
    // paleta. Dialog usa elevation.level3; Chip, secondaryContainer.
    secondaryContainer: colors.base.primary,
    onSecondaryContainer: colors.auxiliary.white,
    surfaceVariant: colors.base.tertiary,
    elevation: {
      ...MD3DarkTheme.colors.elevation,
      level1: colors.base.tertiary,
      level2: colors.base.tertiary,
      level3: colors.base.primary,
      level4: colors.base.primary,
      level5: colors.base.primary,
    },
  },
};
