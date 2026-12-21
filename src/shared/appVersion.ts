import packageJson from '../../package.json';

// O package.json é a fonte única da versão: o build.gradle lê o mesmo campo
// para o versionName, então Ajustes (F8) mostra o que a Play Store mostra.
export const APP_VERSION: string = packageJson.version;
