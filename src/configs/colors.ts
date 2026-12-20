// Paleta PROVISÓRIA, até existir uma identidade visual. Estrutura (igual em
// todo o app): "base" pra fundo/superfícies, "brand" pro destaque da marca,
// "auxiliary" pra feedback semântico, "transparency" pra overlays derivados
// de uma única cor (evita cores soltas inconsistentes entre si).
// `profit`/`loss` são o verde/vermelho do CardLucro (docs/05): lucro e
// prejuízo têm cor própria, não reaproveitam `brand.accent`, para a marca
// poder mudar sem o prejuízo virar "verde".
// O fundo (`base.darkest`) se repete no nativo: splash
// (`bootsplash_background`) em android/app/src/main/res/values/colors.xml e
// no script splash:generate do package.json - mude nos três lugares.
export const colors = {
  base: {
    primary: '#1F3A2E',
    secondary: '#56695F',
    tertiary: '#16201B',
    darkest: '#0E1512',
  },
  brand: {
    // Texto por cima dele é escuro (`base.darkest`): branco no verde claro
    // não tem contraste.
    accent: '#3DDC97',
  },
  money: {
    profit: '#3DDC97',
    loss: '#FF7A6B',
  },
  auxiliary: {
    neutral: '#8FA399',
    positive: '#3DDC97',
    warning: '#FCD753',
    negative: '#FF7A6B',
    white: '#F2F5F3',
    black: '#000000',
  },
  transparency: {
    invisible: 'rgba(86, 105, 95, 0.04)',
    semiTransparent: 'rgba(86, 105, 95, 0.16)',
    opaque: 'rgba(86, 105, 95, 0.4)',
    // Fundo (`base.darkest`) quase opaco, atrás de menus abertos por cima da tela
    backdrop: 'rgba(14, 21, 18, 0.9)',
  },
};
