---
name: ladamczyk-seo
description: Łukasz's SEO front door — applies his sites' context and priorities, then delegates audits, schema, GEO and content checks to the claude-seo skills. Use whenever the user wants SEO work on one of his sites, even if they never say "seo".
---

# ladamczyk-seo

A thin layer over the `claude-seo` plugin: add the site's context, then hand the work to the matching `claude-seo` skill. Never reimplement a check `claude-seo` already does.

## When to use

- SEO work on one of Łukasz's sites: an audit, a single page, schema, sitemap, AI search (GEO) visibility, content.
- The user names the site or its URL and an outcome ("why is the blog not ranking"), even without saying "SEO".

## Site context

TODO: list the sites in scope, each with its goal, audience, stack and the pages that matter most. Until this is filled in, ask the user which site and what it is for.

## Workflow

1. Identify the site and the outcome the user wants.
2. Load that site's context from the section above.
3. Pick the `claude-seo` skill from the routing table and invoke it with the URL plus the context.
4. Rank its findings by the site's goal, not by `claude-seo`'s default order, and report the top items first.

## Routing

| Request                                | `claude-seo` skill |
| -------------------------------------- | ------------------ |
| Full site audit                        | `seo-audit`        |
| One page                               | `seo-page`         |
| Structured data                        | `seo-schema`       |
| `sitemap.xml`, `robots.txt`            | `seo-sitemap`      |
| AI search and citations (GEO)          | `seo-geo`          |
| Content quality, E-E-A-T               | `seo-content`      |
| Strategy for a new site or section     | `seo-plan`         |
| Anything else, or unsure which applies | `seo`              |

If the request spans several rows, then start with `seo-audit` and follow up on the rows its findings point to.

## Example

```text
User: check adamczyk.ovh before I publish the new post
→ site context: adamczyk.ovh (TODO)
→ invoke claude-seo `seo-page` on the post URL with that context
→ report the issues that block the post's goal first
```

## Do NOT

- Do NOT copy `claude-seo` reference material into this skill; route to it instead.
- Do NOT run paid API extensions (DataForSEO and others) without asking first.
