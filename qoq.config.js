export default {
  stats: true,
  srcPath: './scripts',
  prettier: {
    sources: ['.'],
  },
  jscpd: {
    format: ['javascript'],
  },
  knip: {
    entry: ['scripts/*.mjs', '*.config.js'],
    project: ['scripts/*.mjs'],
    ignoreDependencies: [
      // loaded by name, never imported
      '@commitlint/config-conventional',
      // peer dependency of semantic-release-lerna, which publish:release runs through npx
      'lerna',
    ],
  },
  eslint: [
    {
      template: 'qoq-eslint-v9-js',
      files: ['scripts/**/*.mjs', '*.config.js'],
    },
  ],
  skillslint: {
    path: './skills',
  },
};
