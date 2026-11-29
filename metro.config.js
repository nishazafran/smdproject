// Metro config: lets Metro read .cjs files (needed by the Firebase SDK).
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.sourceExts.push('cjs');

module.exports = config;
