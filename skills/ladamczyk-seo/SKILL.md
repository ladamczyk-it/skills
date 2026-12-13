---
name: ladamczyk-seo
description: SEO health check for one domain, e.g. `ladamczyk-seo adamczyk.ovh [--audit]`. Pulls real data from whatever search-console, webmaster and server-log MCPs are connected, finds errors, quick wins and suggestions, and with `--audit` (or when no such MCP is connected) also runs the claude-seo audit and merges everything into one ranked fix plan. Use whenever the user names a domain and asks how it is doing in search, why it is not ranking or indexed, what to fix first, or for an SEO check or audit, even if they never say "seo".
argument-hint: '<domain> [--audit]'
---

# ladamczyk-seo

Turn a domain into one ranked SEO fix plan. Real data from connected MCPs comes first because it shows what Google, Bing and crawlers actually see; the claude-seo audit adds what a crawl can find. This skill gathers and ranks; it never reimplements a check claude-seo already does, and it never applies fixes.

## Arguments

- `<domain>`: required. Strip any scheme and trailing `/` (`https://adamczyk.ovh/` → `adamczyk.ovh`). If missing, ask for it.
- `--audit`: also run the claude-seo audit and merge its findings with the MCP data.

## Workflow

1. **Find data sources.** Look through the connected MCP tools for three kinds of data, whatever the server is called:
   - search performance and indexing (Google Search Console or similar): queries, pages, clicks, impressions, CTR, position, index coverage, sitemaps;
   - webmaster and crawl data (Bing Webmaster Tools or similar): crawl errors, blocked URLs, keywords, backlinks;
   - server logs: requests, status codes, bot hits.

   Call only tools that read. Anything that submits, indexes, deletes or updates changes the live site's standing with a search engine, and that is the user's call, not this skill's.

2. **No matching MCP?** Say which kinds are not connected, skip to step 4 and run the audit even without `--audit`, so the run still produces a plan.

3. **Gather and analyse.** For each source, use the last 28 days against the previous 28 so a change is visible. For search properties, try `sc-domain:<domain>` first, then `https://<domain>/`. Sort what you find into:
   - **Errors**: pages not indexed that should be, crawl errors, 4xx/5xx hit by bots or users, sitemap problems, manual actions.
   - **Quick wins**: pages at position 5–20 with many impressions, high impressions with low CTR (title and meta description), redirects or 404s that still get traffic, internal links to broken URLs.
   - **Suggestions**: falling queries or pages, content gaps visible from queries, slower trends worth watching.

   Keep the numbers (impressions, clicks, hits) next to each finding: they are what makes the ranking in step 5 defensible.

4. **Audit** (with `--audit`, or from step 2): invoke `/claude-seo:seo audit https://<domain>` and wait for its findings.

5. **Merge and rank.** One list, no duplicates: when the audit and an MCP point to the same problem, keep one fix with both tags. Fixes backed by MCP data rank above audit-only ones, because measured traffic or crawl errors outweigh a rule-based warning. Within each group, rank by impact (traffic affected) over effort.

## Report

Answer in chat, no files:

```markdown
# SEO: <domain>

Sources: GSC ✓ · Bing — not connected · logs ✓ · audit ✓

## Errors

- <finding> — <evidence, e.g. "312 impressions, not indexed"> [GSC]

## Quick wins

- ...

## Suggestions

- ...

## Fix plan

1. <fix> — <why, expected effect> [GSC][audit]
2. ...
```

Tags: `[GSC]`, `[Bing]`, `[logs]`, `[audit]`; use the source's real name if it is something else.

## Do NOT

- Do NOT call MCP tools that write (submit URLs, request indexing, edit sitemaps); list them in the plan as steps for the user instead.
- Do NOT apply fixes; stop at the plan.
- Do NOT run paid API extensions (DataForSEO and others) without asking first.
- Do NOT copy claude-seo reference material into this skill; route to it instead.
