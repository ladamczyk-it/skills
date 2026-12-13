import assert from 'node:assert/strict';
import {
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readlinkSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { syncAgy } from './sync-agy.mjs';

const write = (path, content) => {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, content);
};

const setup = () => {
  const home = mkdtempSync(join(tmpdir(), 'sync-agy-'));
  const marketplaces = join(home, '.claude/plugins/marketplaces');
  const own = join(marketplaces, 'mine');
  const dep = join(marketplaces, 'theirs');
  const agy = join(home, '.gemini/antigravity/skills');

  write(
    join(own, '.claude-plugin/marketplace.json'),
    JSON.stringify({
      name: 'mine',
      plugins: [
        {
          name: 'a',
          source: './',
          skills: ['./skills/a'],
          dependencies: [{ name: 'big', marketplace: 'theirs' }, 'local'],
        },
      ],
    })
  );
  write(join(own, 'skills/a/SKILL.md'), '');
  write(
    join(dep, '.claude-plugin/marketplace.json'),
    JSON.stringify({ name: 'theirs', plugins: [{ name: 'big', source: './' }] })
  );
  write(join(dep, 'skills/x/SKILL.md'), '');
  write(join(dep, 'skills/y/SKILL.md'), '');
  mkdirSync(join(dep, 'skills/no-skill'), { recursive: true });

  return { home, own, dep, agy };
};

test('links own and dependency skills, idempotently', () => {
  const { home, own, dep, agy } = setup();

  assert.deepEqual(syncAgy({ home, name: 'mine' }), {
    linked: ['a', 'x', 'y'],
    removed: [],
    refused: [],
  });
  assert.equal(readlinkSync(join(agy, 'a')), join(own, 'skills/a'));
  assert.equal(readlinkSync(join(agy, 'x')), join(dep, 'skills/x'));
  assert.deepEqual(syncAgy({ home, name: 'mine' }), { linked: [], removed: [], refused: [] });
});

test('removes only its own stale links and refuses foreign entries', () => {
  const { home, own, agy } = setup();

  mkdirSync(agy, { recursive: true });
  symlinkSync(join(own, 'skills/gone'), join(agy, 'gone'));
  symlinkSync('/elsewhere/other', join(agy, 'other'));
  symlinkSync('/elsewhere/x', join(agy, 'x'));
  mkdirSync(join(agy, 'y'));

  const report = syncAgy({ home, name: 'mine' });

  assert.deepEqual(report.removed, ['gone']);
  assert.deepEqual(report.linked, ['a']);
  assert.deepEqual(report.refused, ['x (/elsewhere/x)', 'y (not a link)']);
  assert.equal(readlinkSync(join(agy, 'other')), '/elsewhere/other');
  assert.ok(lstatSync(join(agy, 'y')).isDirectory());
});

test('fails when a marketplace is not installed', () => {
  const { home } = setup();

  assert.throws(() => syncAgy({ home, name: 'missing' }), /add the marketplace/);
});
