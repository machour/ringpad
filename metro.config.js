const { withNativeWind } = require('nativewind/metro');
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
config.resolver.useWatchman = false;
config.maxWorkers = 2;
module.exports = withNativeWind(config, { input: './global.css' });
