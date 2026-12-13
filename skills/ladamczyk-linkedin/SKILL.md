---
name: ladamczyk-linkedin
description: Sourced technical LinkedIn post from topic to publish, e.g. `ladamczyk-linkedin [--blog] [topic hint]`. A research agent proposes 3 topics from the author's RSS feeds, the web and their own releases; the chosen one is drafted in the author's voice from a configurable profile (mission, aims, style, experience), a graphic agent renders the image, and after an explicit go-ahead it is posted through whatever LinkedIn-capable MCP is connected, sources in the first comment. `--blog` also writes a linked blog post. Use whenever the user wants a LinkedIn post, a post idea, their twice-weekly post, content for their profile, or a blog post with a LinkedIn teaser, even if they never say "linkedin".
argument-hint: '[--blog] [topic hint]'
---

# ladamczyk-linkedin

Turn the author's expertise into a sourced LinkedIn post, about twice a week. The aim is credibility: every post shows real experience and backs every claim with a source a reader can check. This skill finds and proposes, the author chooses and shapes, and nothing goes public without their explicit go-ahead.

## Arguments

- `[topic hint]`: optional free text. Instead of open discovery, the research agent returns 3 angles on this hint.
- `--blog`: also write a blog post, then make the LinkedIn post its teaser.

## Files

Two files, both outside the skill: the skill is published, the author's data is not.

**Profile**: `~/.config/ladamczyk-linkedin/profile.md`, written by the author, read every run:

```markdown
# Profile

## Mission

## Audience

## Post aims

## Voice and style

<!-- rules, then 2–3 past posts as examples -->

## Experience and expertise

## Topics to avoid

## Sources

<!-- one RSS/Atom URL per line; plus own GitHub user / npm scope for own-work topics -->

## Blog target

<!-- filled on first --blog run: repo path, posts folder, image folder, public URL pattern -->
```

**First use of any setting: ask, then save.** When the profile is missing, or a section a step needs is empty, stop and run a short Q&A with the author before that step. Ask questions in rounds, several at a time, each with a suggested answer the author can accept with "yes". Base the suggestions on what you can find: a CV or personal site repo in the working directory or its siblings (about page, blog author file, product docs), the author's public GitHub or npm profile. Ask for:

- Mission, Audience and Post aims: who should read the posts and what they should think of the author afterwards;
- Voice and style: tone, person (I/we), what to avoid, and 2–3 past posts to use as examples;
- Experience and expertise: the areas the author can speak about first-hand;
- Topics to avoid;
- Sources: the RSS/Atom feeds to watch, and the GitHub user or npm scope for own-work topics;
- Blog target (asked only on the first `--blog` run): repo path, posts folder, image folder, public URL pattern.

Write each answer into the profile as soon as the author confirms it, then go on with the run. Later runs read the profile and never ask again. To change a setting, the author edits the file or asks for that one section again. Guessing these settings gives a post in the wrong voice, which is worse than no post.

**Record**: `~/.local/state/ladamczyk-linkedin/posts.md`:

```markdown
# ladamczyk-linkedin

| Date       | Topic                         | Category | Sources              | Blog slug | Post URL  |
| ---------- | ----------------------------- | -------- | -------------------- | --------- | --------- |
| 2026-12-13 | Vitest stderr noise in agents | own work | https://…, https://… | vitest-…  | https://… |
```

Categories: `news`, `concept`, `pattern`, `own work`. Get today's date with `date +%F`, not from memory.

## Agents

Steps 2 and 6 run in this plugin's own agents, `linkedin-research` and `linkedin-graphic`. If they are not available (e.g. under agy), read `agents/<name>.md` next to this file and run a general-purpose subagent with that file's body as its instructions.

## Workflow

1. **Read the profile and the record.** Open with one line: the date of the last post, how many days ago it was, and which category was used least recently (that one is due). No scheduler runs this skill; the line keeps the twice-a-week rhythm visible.

2. **Research** with the `linkedin-research` agent. Its feed dumps and fetched pages stay out of the main thread, and it opens and checks every source it cites. Give it:
   - the profile's Mission, Audience, Experience and expertise, Topics to avoid and Sources;
   - the topics already in the record;
   - today's date;
   - the hint, if there is one.

   It returns 3 proposals. Each has a category, a hook, why it fits the author, and 2 or more checked sources with verbatim quotes. Show them as they are. The quotes are what step 4 checks claims against.

3. **The author picks** one proposal, or asks for another round.

4. **Draft in the main thread**, in the profile's voice. Unless Voice and style says otherwise:
   - 150–250 words;
   - a hook in the first two lines, because LinkedIn folds the rest behind "…see more";
   - short paragraphs, one concrete takeaway, a link to the author's experience;
   - at most 3 hashtags, no emoji;
   - no links in the body, because LinkedIn cuts the reach of posts with external links; it ends with "Sources in the first comment".

   Check every factual claim against the source quotes. Drop or reword any the quotes do not support, and say which. Iterate with the author until they say it is final.

5. **`--blog`**, once the text is final. If the profile has no Blog target, run the first-use Q&A for it. Read two or three existing posts there and match their file naming and front matter exactly. Write the blog post first: the full version, sources as inline links. Then rework the LinkedIn post into its teaser. Write files only: committing and deploying is the author's call.

6. **Image** with the `linkedin-graphic` agent. Give it:
   - the final post text and its sources;
   - the style source: the Blog target repo's design doc if there is one (e.g. `DESIGN.md`), otherwise nothing;
   - the output folder and slug: with `--blog`, the blog's image folder; otherwise `~/.local/state/ladamczyk-linkedin/images/`, slug `<date>-<topic>`.

   It returns 3 rendered 1080×1350 variants (LinkedIn's 4:5 portrait size, the largest a feed image shows on mobile), each a different concept. The author picks one, optionally with changes. Then call the agent once more with the chosen variant and the feedback, plus the social-card path with `--blog`. With `--blog`, reference the card from the post's front matter in the style the existing posts use. The image is made last so no one pays for a picture of a draft that is still changing.

   Static images only. Animation would need ffmpeg to turn frames into an MP4, and is out of scope until the author asks.

7. **Pre-post check.** Show the final post, the image path, and the first comment: every source as `- <title>: <url>`, plus the blog URL with `--blog`. With `--blog`, fetch the blog URL first; if it does not load, stop and tell the author to deploy, because a teaser pointing at a 404 costs credibility.

8. **Post**, only after the author says "post" in this run. Approval of the text or the image is not approval to publish. Find a connected MCP tool that can create a LinkedIn post by what it does, whatever the server is called. Create the post with the image; add the first comment if a tool can. Whatever the tools cannot do (the image upload, the comment, or posting at all) goes to the author as ready-to-paste text and a file path.

9. **Update the record**: create the folder if missing and add one line with the post URL the MCP returned (empty when posted by hand).

## Report

End with:

```markdown
Posted: <post URL | "not posted, paste-ready below">
Image: <path>
Blog: <file path, URL> (only with --blog)
First comment: <posted | paste-ready below>
```

## Do NOT

- Do NOT publish, comment or upload anything without the "post" go-ahead in this run.
- Do NOT state a claim no source supports.
- Do NOT commit, push or deploy blog files.
- Do NOT write the author's profile data into this skill's folder.
