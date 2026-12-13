// Parses every SKILL.md's frontmatter with `yaml` (strict, unique keys), like
// mattpocock/skills' check-frontmatter.mjs, and checks the folder name and the
// marketplace manifest agree with it, so a skill that would be skipped on install fails here first.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseDocument } from 'yaml';

export const readFrontmatter = (text) => {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);

  if (!match) {
    return { error: 'no frontmatter block' };
  }

  const doc = parseDocument(match[1], { strict: true, uniqueKeys: true });

  return doc.errors.length > 0
    ? { error: doc.errors[0].message.split('\n')[0] }
    : { data: doc.toJS() };
};

// Failures for one skill folder's SKILL.md.
const checkSkill = (root, name) => {
  const file = join(root, 'skills', name, 'SKILL.md');
  const where = relative(root, file);

  if (!existsSync(file)) {
    return [`${where}: missing`];
  }

  const { data, error } = readFrontmatter(readFileSync(file, 'utf8'));

  if (error) {
    return [`${where}: ${error}`];
  }

  const failures = ['name', 'description']
    .filter((key) => typeof data?.[key] !== 'string' || data[key].trim() === '')
    .map((key) => `${where}: missing \`${key}\``);

  if (typeof data?.name === 'string' && data.name !== name) {
    failures.push(`${where}: name \`${data.name}\` does not match folder \`${name}\``);
  }

  return failures;
};

// Failures where skill folders and marketplace plugins do not list each other.
const checkManifest = (root, skills) => {
  const { plugins } = JSON.parse(
    readFileSync(join(root, '.claude-plugin/marketplace.json'), 'utf8')
  );
  const entries = plugins.flatMap((plugin) =>
    (plugin.skills ?? []).map((path) => ({ plugin: plugin.name, path }))
  );
  const listed = new Set(entries.map(({ path }) => basename(path)));

  return [
    ...entries
      .filter(({ path }) => !existsSync(join(root, path, 'SKILL.md')))
      .map(
        ({ plugin, path }) =>
          `marketplace.json: plugin \`${plugin}\` lists ${path}, which has no SKILL.md`
      ),
    ...skills
      .filter((skill) => !listed.has(skill))
      .map((skill) => `skills/${skill}: no plugin in marketplace.json lists it`),
  ];
};

export const checkFrontmatter = (root) => {
  const skills = readdirSync(join(root, 'skills'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  return [...skills.flatMap((name) => checkSkill(root, name)), ...checkManifest(root, skills)];
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const failures = checkFrontmatter(fileURLToPath(new URL('..', import.meta.url)));

  if (failures.length > 0) {
    console.error(failures.join('\n'));
    console.error(
      `\n${failures.length} SKILL.md error(s). Quote any frontmatter value containing ": " or starting with a YAML indicator character.`
    );
    process.exit(1);
  }

  process.stdout.write('All SKILL.md frontmatter parses and matches marketplace.json.\n');
}
