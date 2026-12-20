// Fuso fixo para os testes de data darem o mesmo resultado em qualquer
// máquina (e no CI). Precisa ser aqui: trocar process.env.TZ dentro de um
// teste não tem efeito no Jest.
process.env.TZ = 'America/Sao_Paulo';

module.exports = {
  preset: '@react-native/jest-preset',
};
