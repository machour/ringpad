module.exports = {
  presets: [
    [
      require.resolve('babel-preset-expo', {
        paths: [require.resolve('expo/package.json')],
      }),
      { jsxImportSource: 'nativewind' },
    ],
    'nativewind/babel',
  ],
};
