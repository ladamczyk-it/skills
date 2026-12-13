# CLAUDE.md

A personal Claude Code skills marketplace (`ladamczyk-skills`), one plugin per skill in `skills/<name>/`, synced to agy via `npm run sync:agy`.

- A skill's folder name, its frontmatter `name` and its plugin name in `.claude-plugin/marketplace.json` are identical. `npm run check:frontmatter` enforces it.
- Never edit `metadata.version` or plugin `description` in `marketplace.json` by hand: `npm run sync:plugin-version` writes them (from the release version and each SKILL.md).
- Skill names must not clash with a dependency's skills: agy links every skill into one flat folder. That is why the SEO skill is `ladamczyk-seo`, since `claude-seo` ships `seo`.
- Gate before pushing: `npm run husky:pre-push`. Commits follow conventional commits; releases are cut locally with `npm run publish:release`.
