import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { checkFrontmatter } from './check-frontmatter.mjs';

const repo = (skills, plugins) => {
  const root = mkdtempSync(join(tmpdir(), 'check-frontmatter-'));

  mkdirSync(join(root, '.claude-plugin'));
  writeFileSync(join(root, '.claude-plugin/marketplace.json'), JSON.stringify({ plugins }));

  for (const [name, text] of Object.entries(skills)) {
    mkdirSync(join(root, 'skills', name), { recursive: true });
    writeFileSync(join(root, 'skills', name, 'SKILL.md'), text);
  }

  return root;
};

test('passes a valid skill listed in the manifest', () => {
  const root = repo({ ok: '---\nname: ok\ndescription: Does things.\n---\n' }, [
    { name: 'ok', skills: ['./skills/ok'] },
  ]);

  assert.deepEqual(checkFrontmatter(root), []);
});

test('reports every kind of drift', () => {
  const root = repo(
    {
      bad: '---\ndescription: a: b\n---\n',
      none: '# no frontmatter\n',
      dupe: '---\nname: dupe\nname: dupe\ndescription: x\n---\n',
      other: '---\nname: renamed\ndescription: x\n---\n',
    },
    [{ name: 'p', skills: ['./skills/bad', './skills/none', './skills/dupe', './skills/missing'] }]
  );
  const failures = checkFrontmatter(root).join('\n');

  assert.match(failures, /skills\/bad\/SKILL.md: .*mapping/i);
  assert.match(failures, /skills\/none\/SKILL.md: no frontmatter block/);
  assert.match(failures, /skills\/dupe\/SKILL.md: .*unique/i);
  assert.match(failures, /skills\/other\/SKILL.md: name `renamed` does not match folder `other`/);
  assert.match(failures, /plugin `p` lists .\/skills\/missing, which has no SKILL.md/);
  assert.match(failures, /skills\/other: no plugin in marketplace.json lists it/);
});
