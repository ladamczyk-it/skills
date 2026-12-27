---
name: ladamczyk-medium
description: Review and packaging of a hand-written Medium post, mainly a blog-first cross-post, e.g. `ladamczyk-medium <blog URL, post file or draft>`. Checks claims, the canonical URL, image captions, AI and affiliate disclosure, paywall risk and topics, prepares a 1400x788 cover, and returns paste-ready text with a pre-publish checklist. Never drafts over or rewrites the author's prose and never publishes. Use whenever the user wants to cross-post or republish a blog post on Medium, check a Medium draft before publishing, or make a Medium cover, even if they only say "put this on Medium".
argument-hint: '<blog URL | post file | draft>'
---

# ladamczyk-medium

Get a post the author wrote by hand ready for Medium. The main flow is a cross-post of a post already live on the author's blog; an original Medium-first draft is the second. The prose is theirs: report problems and suggest fixes, and change a sentence only when they ask for that change. Do not draft from scratch, and do not run `humanizer` unless they ask for it. The skill never publishes.

Read `references/medium.md` before the checks. It holds Medium's rules and the author's image policy.

## Arguments

`<blog URL | post file | draft>`: a handoff from `ladamczyk-blog`, the URL or path of a published blog post, or a hand-written draft. If it is missing, ask for it in one line.

- **cross-post**: the post is, or is meant to be, on the author's blog.
- **original**: it goes to Medium first.

## Shared parts

`ladamczyk-writing` owns the profile (`~/.config/ladamczyk-writing/profile.md`), its first-use Q&A and the `writing-graphic` agent. Invoke it for those. This skill needs its own **Medium target** section; ask for it the first time, but do not hold the checks back for it: run them with the defaults (`blog-first`, `always-caption-ai`). If plugin skills or agents are not available (e.g. under agy), read `../ladamczyk-writing/SKILL.md` and `../ladamczyk-writing/agents/writing-graphic.md` next to this file's folder.

## Workflow

Run every check before answering, so the author gets all problems at once. A **blocker** stops the export (step 5); a **warning** does not.

1. **Canonical.**
   - cross-post: require the live original URL (from the handoff, or the Blog target's URL pattern, confirmed by the author). Check it: `curl -sSL -o /dev/null -w '%{http_code} %{url_effective}' '<url>'`. Anything but 200, or no URL, is a blocker: tell the author to deploy first. After a redirect, the final URL is the canonical one, provided it is still this post.
   - original: the canonical is the Medium post itself; write `self`.

2. **Claims.**
   - cross-post with `ladamczyk-blog` quotes: check each claim about the world, and each quotation, against them. Report drift; do not fix it silently. If the live post differs from the handed-off text, say where.
   - no quotes (original, or URL only): list factual claims that carry no source. Claims about the author are theirs: do not question them, and never add one.

3. **Images and cover.** Apply the image policy to every image, the cover included. When there is no suitable cover, offer one from the `writing-graphic` agent: size `1400x788`, the final text and sources, the Blog target repo's design doc if any, output folder `~/.local/state/ladamczyk-medium/images/`, slug `<date>-<topic>`. The blog's 1200x630 card is an accepted fallback. Make it only on their yes.

4. **Policy and metadata.** AI disclosure, affiliate and self-promotion disclosure, paywall and distribution, title, subtitle, topics, code blocks. Suggest a subtitle or topics when missing; the author picks.

5. **Export.** With any blocker open, list the blockers with the fix for each, then the warnings, and stop: no paste-ready package. A missing caption is fixed by the author accepting the suggested one. With none open:
   - write the package to `~/.local/state/ladamczyk-medium/<date>-<slug>.md`: title, subtitle, topics, body unchanged apart from edits the author asked for, each image's caption and alt text;
   - give the publishing steps (importer or `/new-story`, then the canonical setting) and the pre-publish checklist from the reference.

6. **Record** one row in `~/.local/state/ladamczyk-medium/posts.md`, creating it if missing, and fill the Medium URL when the author gives it:

   ```markdown
   | Date | Title | Origin | Canonical URL | Image type | Paywall | AI disclosure | Medium URL |
   | ---- | ----- | ------ | ------------- | ---------- | ------- | ------------- | ---------- |
   ```

   `Origin` is `cross-post` or `original`; `Image type` is `ai`, `ai-assisted`, `own`, `external` or `none`.

## Optional, only on request

- Readability, E-E-A-T or invisible-watermark check: invoke `claude-seo`'s `seo-content`, read-only. If it is not installed, say so in one line.
- After the export, offer a LinkedIn teaser through `ladamczyk-linkedin` (pointing at the blog URL for a cross-post). It does its own go-ahead before posting.

## Report

End with:

```markdown
Medium: <cross-post | original>, canonical <URL | self | BLOCKED>
Blockers: <list | none>
Warnings: <list | none>
Package: <path | not exported>
Next: <the one thing the author does now>
```

## Do NOT

- Do NOT publish, call Medium's API or undocumented endpoints, or drive the Medium site to get around that.
- Do NOT rewrite, humanize or add AI disclosure text to the author's prose unasked.
- Do NOT write the author's profile data into this skill's folder.
