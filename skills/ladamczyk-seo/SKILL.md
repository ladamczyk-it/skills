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

## Record

Search data moves slowly: Search Console lags 2–3 days and re-crawls take days to weeks, so a fix shows up in the numbers long after it ships. Without memory, every run would propose the same problems again. Keep one file per domain at `~/.local/state/ladamczyk-seo/<domain>.md`:

```markdown
# ladamczyk-seo: adamczyk.ovh

Last run: 2026-12-13

| Key                      | Planned    | Fix                                | Tags       |
| ------------------------ | ---------- | ---------------------------------- | ---------- |
| not-indexed /blog/x      | 2026-12-13 | Add to sitemap, fix canonical      | GSC, audit |
| low-ctr "seo audit tool" | 2026-12-13 | Rewrite title and meta description | GSC        |
```

The key is `<issue-type> <url-path or "query">`, so the same problem gets the same key every run. Reuse issue types already in the file; for new ones, use short kebab-case names such as `not-indexed`, `crawl-error`, `404-traffic`, `5xx`, `low-ctr`, `striking-distance`, `sitemap`, `falling-query`, or an audit check name. Get today's date with `date +%F`, not from memory. The user may edit or delete lines; deleting a line makes that problem come back.

## Workflow

0. **Read the record** if it exists. If `Last run` is less than 3 days ago, open the report with a warning: the date of the last run, and that the data cannot show the effect of fixes yet. Then carry on, because the user asked for this run.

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

   Then check each finding against the record by key:
   - planned less than 28 days ago: move it to **Already planned**, out of the fix plan. Its fix needs time to show in the data.
   - planned 28 days ago or more and still in the data: keep it in the fix plan, marked `still present since <planned date>`, because the fix did not work or was never applied.
   - in the record but gone from the data: list it under **Resolved since last run**.

6. **Update the record.** Create `~/.local/state/ladamczyk-seo/` if it is missing. Add every new fix-plan item with today's date. Set today's date on items that came back after 28 days. Delete resolved items, and set `Last run` to today.

## Report

Answer in chat. The record is the only file this skill writes.

```markdown
# SEO: <domain>

> Last run 2026-12-12: fixes need days to weeks to show in search data, so expect few changes. (only when the last run was less than 3 days ago)

Sources: GSC ✓ · Bing — not connected · logs ✓ · audit ✓

## Errors

- <finding> — <evidence, e.g. "312 impressions, not indexed"> [GSC]

## Quick wins

- ...

## Suggestions

- ...

## Fix plan

1. <fix> — <why, expected effect> [GSC][audit]
2. <fix> — still present since 2026-11-10 [GSC]

## Already planned

- not-indexed /blog/x — planned 2026-12-01

## Resolved since last run

- 404-traffic /old-page
```

Leave out sections that would be empty.

Tags: `[GSC]`, `[Bing]`, `[logs]`, `[audit]`; use the source's real name if it is something else.

## Do NOT

- Do NOT call MCP tools that write (submit URLs, request indexing, edit sitemaps); list them in the plan as steps for the user instead.
- Do NOT apply fixes; stop at the plan.
- Do NOT write any file except the record.
- Do NOT run paid API extensions (DataForSEO and others) without asking first.
- Do NOT copy claude-seo reference material into this skill; route to it instead.
