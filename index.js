/**
 * @format
 */

// Antes do App: criar o Crashlytics já instala o tratador global de erros do
// React Native Firebase, e assim um erro ao carregar os módulos do App também
// é registrado. Não instale outro tratador por cima: cada erro contaria duas
// vezes.
import './src/services/crashReporting/crashReporting.service';
import { AppRegistry } from 'react-native';
import App from './src/App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
