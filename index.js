/**
 * @format
 */

import 'react-native-url-polyfill/auto';
import 'intl-pluralrules';

// Polyfill self for libraries that expect it (e.g., iztro/webpack builds)
if (typeof self === 'undefined') {
  global.self = global;
}

import { AppRegistry, LogBox } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

// 忽略特定的黄色警告
LogBox.ignoreLogs([
  'InteractionManager has been deprecated',
]);

AppRegistry.registerComponent(appName, () => App);
