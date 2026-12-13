import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { readFrontmatter } from './check-frontmatter.mjs';

// Keeps .claude-plugin/marketplace.json in step with its sources of truth:
// metadata.version from the release version, and every plugin's description from
// its skill's frontmatter (plugin name = skills/<name>/), so the two trigger blurbs never disagree.
// Run by semantic-release (prepare step), never edited by hand — see release.config.js.
export const syncManifest = (source, version, descriptionOf) => {
  const names = JSON.parse(source).plugins.map((plugin) => plugin.name);
  // Patched as text, not re-serialised, so the file keeps its Prettier formatting.
  // Function replacers, because both values can contain `$`. Each entry's
  // description is the one right after its own "name", so plugins never swap.
  const patched = names.reduce(
    (text, name) =>
      text.replace(
        new RegExp(`("name":\\s*"${name}",\\s*"description":\\s*)"(?:[^"\\\\]|\\\\.)*"`),
        (_, head) => head + JSON.stringify(descriptionOf(name))
      ),
    source.replace(/("metadata":\s*\{[^}]*?"version":\s*")[^"]*/, (_, head) => head + version)
  );
  const parsed = JSON.parse(patched);
  const stale = parsed.plugins.filter(
    (plugin) => plugin.description !== descriptionOf(plugin.name)
  );

  if (parsed.metadata.version !== version || stale.length > 0) {
    throw new Error(
      `Failed to sync marketplace.json (version ${version}; stale: ${stale.map((p) => p.name).join(', ') || 'none'})`
    );
  }

  return patched;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const manifestUrl = new URL('../.claude-plugin/marketplace.json', import.meta.url);
  const version =
    process.argv[2] ??
    JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
  const descriptionOf = (name) => {
    const { data, error } = readFrontmatter(
      readFileSync(new URL(`../skills/${name}/SKILL.md`, import.meta.url), 'utf8')
    );

    if (error || !data?.description) {
      throw new Error(`No description in skills/${name}/SKILL.md: ${error ?? 'empty'}`);
    }

    return data.description;
  };

  writeFileSync(
    manifestUrl,
    syncManifest(readFileSync(manifestUrl, 'utf8'), version, descriptionOf)
  );
  process.stdout.write(`marketplace.json synced to ${version}\n`);
}
