export default {
  stats: true,
  srcPath: './scripts',
  format: {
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
  lint: {
    engine: 'oxlint',
    configs: [
      {
        template: 'qoq-oxlint-js',
        files: ['scripts/**/*.mjs', '*.config.js'],
      },
    ],
  },
  skillslint: {
    path: './skills',
  },
};
