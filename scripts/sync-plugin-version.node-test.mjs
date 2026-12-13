import assert from 'node:assert/strict';
import { test } from 'node:test';

import { syncManifest } from './sync-plugin-version.mjs';

const source = `{
  "metadata": { "description": "x", "version": "0.0.0" },
  "plugins": [
    { "name": "a", "description": "old", "source": "./" },
    { "name": "b", "description": "", "source": "./" }
  ]
}
`;

test('writes the version and each plugin its own description, keeping formatting', () => {
  const descriptions = { a: 'Costs $1 "quoted"', b: 'B: second' };
  const patched = syncManifest(source, '1.2.3', (name) => descriptions[name]);
  const parsed = JSON.parse(patched);

  assert.equal(parsed.metadata.version, '1.2.3');
  assert.deepEqual(
    parsed.plugins.map((plugin) => plugin.description),
    ['Costs $1 "quoted"', 'B: second']
  );
  assert.equal(patched.split('\n').length, source.split('\n').length);
});
