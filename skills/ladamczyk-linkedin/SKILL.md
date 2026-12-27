---
name: ladamczyk-linkedin
description: Sourced technical LinkedIn post from topic to publish, e.g. `ladamczyk-linkedin [topic hint]`. A research agent proposes 3 topics from the author's RSS feeds, the web and their own releases; the chosen one is drafted in the author's voice from the shared writing profile (mission, aims, style, experience) and humanized, a graphic agent renders the image, and after an explicit go-ahead it is posted through whatever LinkedIn-capable MCP is connected, sources at the bottom of the post and always with an attached image, never a link preview. Ends by offering to expand the post into a blog post through ladamczyk-blog. Use whenever the user wants a LinkedIn post, a post idea, their twice-weekly post, content for their profile, or a LinkedIn teaser for a blog post, even if they never say "linkedin".
argument-hint: '[topic hint]'
---

# ladamczyk-linkedin

Turn the author's expertise into a sourced LinkedIn post, about twice a week. The aim is credibility: every post shows real experience and backs every claim with a source a reader can check. This skill finds and proposes, the author chooses and shapes, and nothing goes public without their explicit go-ahead.

## Arguments

- `[topic hint]`: optional free text. Instead of open discovery, the research agent returns 3 angles on this hint.
- When `ladamczyk-blog` hands off (see _Input from a blog post_), the input is a blog post instead.

## Files

Both live outside the skill: the skill is published, the author's data is not.

**Profile**: `~/.config/ladamczyk-writing/profile.md`, owned by the `ladamczyk-writing` skill, which also holds its format and its first-use Q&A. This skill needs the shared sections plus **Sources**. When the profile is missing, or a section a step needs is empty, run that Q&A before the step. Under agy, read `../ladamczyk-writing/SKILL.md` next to this file's folder.

**Record**: `~/.local/state/ladamczyk-linkedin/posts.md`:

```markdown
# ladamczyk-linkedin

| Date       | Topic                         | Category | Sources              | Blog slug | Post URL  |
| ---------- | ----------------------------- | -------- | -------------------- | --------- | --------- |
| 2026-12-13 | Vitest stderr noise in agents | own work | https://…, https://… | vitest-…  | https://… |
```

Categories: `news`, `concept`, `pattern`, `own work`. Get today's date with `date +%F`, not from memory.

## Agents

Step 2 runs in this plugin's `linkedin-research` agent, and step 5 in `ladamczyk-writing`'s `writing-graphic` agent. If plugin agents are not available (e.g. under agy), read `agents/linkedin-research.md` next to this file, or `../ladamczyk-writing/agents/writing-graphic.md`, and run a general-purpose subagent with that file's body as its instructions.

## Workflow

1. **Read the profile and the record.** Open with one line: the date of the last post, how many days ago it was, and which category was used least recently (that one is due). No scheduler runs this skill; the line keeps the twice-a-week rhythm visible.

2. **Research** with the `linkedin-research` agent. Its feed dumps and fetched pages stay out of the main thread, and it opens and checks every source it cites. Give it:
   - the profile's Mission, Audience, Experience and expertise, Topics to avoid and Sources;
   - the topics already in the record;
   - today's date;
   - the hint, if there is one;
   - the Templates section of `references/linkedin.md`.

   It returns 3 proposals. Each has a category, a template, a hook, why it fits the author, and 2 or more checked sources with verbatim quotes. Show them as they are. The quotes are what step 4 checks claims against.

3. **The author picks** one proposal, or asks for another round.

4. **Draft in the main thread**, in the profile's voice and the proposal's template. Follow `references/linkedin.md` (Format, LinkedIn tells, the template) unless Voice and style says otherwise. Also:
   - one concrete takeaway, linked to the author's experience. When a sentence needs an opinion, anecdote or number about the author that neither they nor the profile gave, write `[MY TAKE: <what is missing>]` instead of inventing it; the author fills it or the sentence goes. This covers views and habits too: an "I think", "I'd check" or "I read the diff" they never said is invented, and flagging it under the draft does not make it theirs.
   - no emoji;
   - the hashtags, then the sources block, as in Format. A teaser's `Full post:` line holds the blog URL.

   Then humanize the draft through `ladamczyk-writing`, keeping any `[MY TAKE]` slot, before the author sees it.

   Check the humanized text against the source quotes and against Format and LinkedIn tells. Humanizing rewords sentences, so a claim can drift away from what its source supports, and the length can drift too; checking after it catches both. Source quotes back claims about the world; claims about the author come from the author or the profile, so keep those without a source. Text in quotation marks attributed to a source must match it word for word: restore it, or drop the quote marks. Drop or reword any claim about the world the quotes do not support, and say which. Iterate with the author until they say it is final. The author's own edits are already human: humanize again only when they ask.

5. **Image** with the `writing-graphic` agent, once no `[MY TAKE]` slot is left: an open slot also blocks the pre-check and posting. Give it:
   - the final post text and its sources;
   - size `1080x1350`;
   - the style source: the Blog target repo's design doc if there is one (e.g. `DESIGN.md`), otherwise nothing;
   - the output folder `~/.local/state/ladamczyk-linkedin/images/` and slug `<date>-<topic>`.

   A teaser skips this step: its image is the blog's own social card (see Input from a blog post).

   It returns 3 rendered 1080×1350 variants (LinkedIn's 4:5 portrait size, the largest a feed image shows on mobile), each a different concept. The author picks one, optionally with changes. Then call the agent once more with the chosen variant and the feedback. The image is made last so no one pays for a picture of a draft that is still changing.

   Static images only. Animation would need ffmpeg to turn frames into an MP4, and is out of scope until the author asks.

6. **Pre-post check.** Show the whole post as it will go out, sources block included, and the image path or URL. If the posting tool has a dry run, use it to check the length and the payload. If now (`date`) is outside the Timing windows in `references/linkedin.md`, add one line naming the next window; it is advice, not a block. For a teaser, fetch the blog URL first; if it does not load, stop and tell the author to deploy, because a teaser pointing at a 404 costs credibility.

7. **Post**, only after the author says "post" in this run. Approval of the text or the image is not approval to publish. Find a connected MCP tool that can create a LinkedIn post by what it does, whatever the server is called. Get the image to it the way its description says: a local file may need copying to the MCP host first (e.g. `chmod 644`, then scp to the folder it names, then pass the server-side path), while a public URL needs no copy. Then create the post with the image attached. If the image cannot be attached (the copy fails, or no tool takes images), do not post through the MCP: a post with links and no image shows a link-preview card. Give the author the ready-to-paste text and the image path or URL instead, as for anything else the tools cannot do.

8. **Update the record**: create the folder if missing and add one line with the post URL the MCP returned (empty when posted by hand), and the blog slug for a teaser. If the author rewrote sentences themselves (asking for changes does not count), offer to save the final post as an example in the profile's Voice and style, and do it only on their yes. Keep at most 3 examples, replacing the oldest.

9. **Follow-up: blog.** Unless this run is a teaser, ask: "Expand this into a blog post?" On yes, invoke `ladamczyk-blog` with the final post text, the sources with their quotes, and the post URL. The blog skill writes the longer version and, once it is deployed, offers to add the blog link to this post.

## Input from a blog post

When `ladamczyk-blog` hands off a blog post (file path, public URL, final text, sources with quotes, social card path and public URL):

- skip steps 2–3: the blog's sources are the research, and its topic is the pick. Use the record's category that fits it best;
- in step 4, write a teaser that makes one point from the post and gives a reason to read the rest, using the template that fits it. Draft it from the blog text, and check its claims against the blog's source quotes;
- skip the agent in step 5: the image is the blog's social card, attached by its public URL. The URL loads once step 6 has checked that the blog is deployed, so it needs no copy to the MCP host;
- skip step 9.

## Report

End with:

```markdown
Posted: <post URL | "not posted, paste-ready below">
Image: <path | URL> (attached | paste-ready)
Blog: <URL> (only for a teaser)
Blog follow-up: <started | declined | n/a>
Next: reply to every comment in the first hour.
```

## Do NOT

- Do NOT publish, comment or upload anything without the "post" go-ahead in this run.
- Do NOT state a claim about the world that no source supports, or one about the author that they did not give.
- Do NOT write the author's profile data into this skill's folder.
- Do NOT pull more of upstream `social` into `references/linkedin.md` than LinkedIn needs; refresh it by diffing upstream since its recorded commit.
