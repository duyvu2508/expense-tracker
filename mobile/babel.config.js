module.exports = (api) => {
  // Jest needs ES modules compiled to CommonJS; the app bundle keeps them for tree-shaking.
  const isTest = api.env('test')
  api.cache.using(() => isTest)

  const plugins = [
    '@lingui/babel-plugin-lingui-macro',
    'react-native-reanimated/plugin',
    ['babel-plugin-react-compiler', { target: '19' }]
  ]

  return {
    presets: [
      [
        'babel-preset-expo',
        {
          lazyImports: true,
          disableImportExportTransform: !isTest,
          disableDeepImportWarnings: true // take a look at this discussions https://github.com/react-native-community/discussions-and-proposals/discussions/893#top
        }
      ]
    ],
    plugins
  }
}
