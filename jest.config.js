// Fuso fixo para os testes de data darem o mesmo resultado em qualquer
// máquina (e no CI). Precisa ser aqui: trocar process.env.TZ dentro de um
// teste não tem efeito no Jest.
process.env.TZ = 'America/Sao_Paulo';

module.exports = {
  preset: '@react-native/jest-preset',
  // O padrão do preset, mais o immer (usado pelo Redux Toolkit), que só é
  // publicado como ESM: sem isso, nenhum teste de slice do redux roda.
  transformIgnorePatterns: ['node_modules/(?!((jest-)?react-native|@react-native(-community)?|immer)/)'],
};
