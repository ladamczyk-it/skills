// Links this marketplace's skills, as Claude Code installed them, into Antigravity (agy),
// plus the skills of every plugin they depend on: agy has no dependency system.
// Links point into ~/.claude/plugins/marketplaces/<name>, so agy only ever runs released skills.
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  symlinkSync,
  unlinkSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const readManifest = (dir) =>
  JSON.parse(readFileSync(join(dir, '.claude-plugin/marketplace.json'), 'utf8'));

// A plugin's skill folders: its `skills` list, else every folder with a SKILL.md under <source>/skills.
const skillDirsOf = (marketplaceDir, plugin) => {
  if (typeof plugin.source !== 'string') {
    throw new Error(
      `plugin \`${plugin.name}\` is not in its marketplace clone (source ${JSON.stringify(plugin.source)})`
    );
  }

  const root = resolve(marketplaceDir, plugin.source);

  if (plugin.skills) {
    return plugin.skills.map((path) => resolve(root, path));
  }

  const skillsDir = join(root, 'skills');

  return existsSync(skillsDir)
    ? readdirSync(skillsDir)
        .map((name) => join(skillsDir, name))
        .filter((dir) => existsSync(join(dir, 'SKILL.md')))
    : [];
};

// Skill folders of one cross-marketplace dependency, from its installed marketplace clone.
const dependencySkillDirs = (marketplaces, dependency) => {
  const dir = join(marketplaces, dependency.marketplace);

  if (!existsSync(dir)) {
    throw new Error(
      `${dir} not found: add the \`${dependency.marketplace}\` marketplace in Claude Code first`
    );
  }

  const plugin = readManifest(dir).plugins.find((entry) => entry.name === dependency.name);

  if (!plugin) {
    throw new Error(`no plugin \`${dependency.name}\` in ${dependency.marketplace}`);
  }

  return { dir, skills: skillDirsOf(dir, plugin) };
};

// Link name -> target folder for every own skill and every dependency skill.
const collectWanted = (marketplaces, ownDir) => {
  const wanted = new Map();
  const managedDirs = [ownDir];
  const want = (dir) => {
    const link = basename(dir);

    if (wanted.has(link) && wanted.get(link) !== dir) {
      throw new Error(`two skills named \`${link}\`: ${wanted.get(link)} and ${dir}`);
    }

    wanted.set(link, dir);
  };

  for (const plugin of readManifest(ownDir).plugins) {
    skillDirsOf(ownDir, plugin).forEach(want);

    // shortcut: only direct cross-marketplace dependencies are followed, add recursion when a dependency has its own.
    // Same-marketplace dependencies (no `marketplace`) are linked as own plugins already.
    for (const dependency of (plugin.dependencies ?? []).filter((entry) => entry?.marketplace)) {
      const { dir, skills } = dependencySkillDirs(marketplaces, dependency);

      managedDirs.push(dir);
      skills.forEach(want);
    }
  }

  return { wanted, managedDirs };
};

const linkTarget = (path) => {
  const stat = lstatSync(path, { throwIfNoEntry: false });

  return { exists: Boolean(stat), target: stat?.isSymbolicLink() ? readlinkSync(path) : undefined };
};

export const syncAgy = ({ home, name }) => {
  const marketplaces = join(home, '.claude/plugins/marketplaces');
  const ownDir = join(marketplaces, name);
  const agyDir = join(home, '.gemini/antigravity/skills');

  if (!existsSync(ownDir)) {
    throw new Error(`${ownDir} not found: add the marketplace in Claude Code first`);
  }

  const { wanted, managedDirs } = collectWanted(marketplaces, ownDir);
  const inside = (target, dirs) => dirs.some((dir) => target?.startsWith(`${dir}/`));
  const report = { linked: [], removed: [], refused: [] };

  mkdirSync(agyDir, { recursive: true });

  for (const link of readdirSync(agyDir).filter((entry) => !wanted.has(entry))) {
    if (inside(linkTarget(join(agyDir, link)).target, [ownDir])) {
      unlinkSync(join(agyDir, link));
      report.removed.push(link);
    }
  }

  for (const [link, target] of wanted) {
    const path = join(agyDir, link);
    const current = linkTarget(path);

    if (current.target === target) {
      continue;
    }

    // Links into a marketplace clone this script reads are its own to replace; anything else is refused.
    if (current.exists && !inside(current.target, managedDirs)) {
      report.refused.push(`${link} (${current.target ?? 'not a link'})`);
      continue;
    }

    if (current.exists) {
      unlinkSync(path);
    }

    symlinkSync(target, path);
    report.linked.push(link);
  }

  return report;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { name } = readManifest(fileURLToPath(new URL('..', import.meta.url)));
  try {
    const { linked, removed, refused } = syncAgy({ home: homedir(), name });

    process.stdout.write(`agy: linked ${linked.length}, removed ${removed.length}\n`);
    refused.forEach((entry) => console.error(`refused: ${entry}`));
    process.exitCode = refused.length > 0 ? 1 : 0;
  } catch (error) {
    console.error(`sync:agy: ${error.message}`);
    process.exitCode = 1;
  }
}
