# @ladamczyk/skills

Łukasz Adamczyk's personal skills collection, not tied to any project: a Claude Code plugin marketplace, synced to Antigravity (`agy`).

## Install in Claude Code

```text
/plugin marketplace add AgriciDaniel/claude-seo
/plugin marketplace add blader/humanizer
/plugin marketplace add ladamczyk-it/skills
/plugin install ladamczyk-seo@ladamczyk-skills
/plugin install ladamczyk-linkedin@ladamczyk-skills
/plugin install ladamczyk-blog@ladamczyk-skills
/plugin install ladamczyk-medium@ladamczyk-skills
/plugin install ladamczyk-skill-creator@ladamczyk-skills
```

Each skill is its own plugin. Dependencies (here `claude-seo` and `humanizer`) install with it, but their marketplace has to be added first.

| Plugin                    | What it does                                                                                               | Depends on                              |
| ------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| `ladamczyk-seo`           | SEO front door: adds site context, delegates to claude-seo                                                 | `claude-seo@agricidaniel-claude-seo`    |
| `ladamczyk-linkedin`      | Sourced LinkedIn posts: research agent, drafting in your voice, graphic agent, post via MCP, optional blog | `ladamczyk-writing`                     |
| `ladamczyk-blog`          | Sourced blog posts in your voice, claim-checked, written into your blog repo                               | `ladamczyk-writing`                     |
| `ladamczyk-medium`        | Reviews and packages hand-written Medium posts, blog-first cross-posts                                     | `ladamczyk-writing`                     |
| `ladamczyk-writing`       | Shared writing profile, humanizing in your voice, graphic agent                                            | `humanizer@humanizer`                   |
| `ladamczyk-skill-creator` | Runs the native skill-creator, adds how evals are maintained: reuse, reruns, accepted runs                 | `skill-creator@claude-plugins-official` |

## Sync to agy

After installing or updating the plugins in Claude Code:

```sh
npm run sync:agy
```

It symlinks every skill from `~/.claude/plugins/marketplaces/ladamczyk-skills`, plus every skill of its dependencies, into `~/.gemini/config/skills/`. It removes only its own stale links and refuses to overwrite anything else.

## Develop

- `npm run check:frontmatter`: SKILL.md frontmatter parses strictly, `name` matches the folder, and skills and `marketplace.json` list each other.
- `npm test`: `node:test` suites for the scripts.
- `npm run qoq:check`: prettier, eslint, knip, jscpd and skillslint. All three run on pre-push.
- `npm run publish:release`: semantic-release from conventional commits on `main`. The version goes to `lerna.json`, `package.json` and `marketplace.json`, and each plugin's description is copied from its SKILL.md. Needs `GITHUB_TOKEN` in `.env.local` (see `.env.local.dist`).

To add a skill: create `skills/<name>/SKILL.md` and add a plugin entry with `"description": ""` to `.claude-plugin/marketplace.json`, then run `npm run sync:plugin-version`.
