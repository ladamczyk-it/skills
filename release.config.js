import dotenv from 'dotenv';

dotenv.config({ path: ['./.env.local'] });

export default {
  branches: ['main'],
  plugins: [
    [
      '@semantic-release/commit-analyzer',
      {
        preset: 'conventionalcommits',
      },
    ],
    '@semantic-release/release-notes-generator',
    ['semantic-release-lerna', { latch: 'patch', npmPublish: false, npmVerifyAuth: false }],
    '@semantic-release/changelog',
    // The marketplace manifest carries the collection version; the script writes it.
    // Never edit .claude-plugin/marketplace.json's metadata.version by hand.
    [
      '@semantic-release/exec',
      {
        prepareCmd: 'npm run sync:plugin-version -- ${nextRelease.version}',
      },
    ],
    [
      '@semantic-release/git',
      {
        message: 'chore(release): ${nextRelease.version}\n\n${nextRelease.notes}',
        assets: [
          '.claude-plugin/marketplace.json',
          'CHANGELOG.md',
          'lerna.json',
          'package.json',
          'package-lock.json',
        ],
      },
    ],
    '@semantic-release/github',
  ],
  ci: false,
};
