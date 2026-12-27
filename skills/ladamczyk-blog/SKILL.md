---
name: ladamczyk-blog
description: Sourced technical blog post in the author's voice, from topic to files ready to deploy, e.g. `ladamczyk-blog <topic or notes>`. A research agent finds and checks sources for the author's topic; the post is drafted from the shared writing profile, humanized, claim-checked against verbatim source quotes, given a social card, and written into the author's blog repo matching its existing posts. Ends by offering a LinkedIn teaser through ladamczyk-linkedin and a Medium cross-post through ladamczyk-medium. Use whenever the user wants a blog post, an article, a write-up for their site, or wants to expand a LinkedIn post into a longer piece, even if they never say "blog".
argument-hint: '<topic or notes>'
---

# ladamczyk-blog

Turn a topic the author brings into a sourced blog post on their own site. The aim is credibility: the post shows real experience and backs every claim with a source a reader can check. The author chooses the topic and shapes the text. The skill writes files only: committing, deploying and publishing are the author's call.

## Arguments

- `<topic or notes>`: free text, or a path to the author's notes. Required. If it is missing, ask for it in one line.
- When `ladamczyk-linkedin` hands off (see _Input from LinkedIn_), the input is the LinkedIn post instead.

## Shared parts

`ladamczyk-writing` owns the profile (`~/.config/ladamczyk-writing/profile.md`), its first-use Q&A, the Humanize step and the `writing-graphic` agent. Invoke it for those, and read its SKILL.md for the profile format. This skill needs the shared sections and its own **Blog target** section. If plugin skills or agents are not available (e.g. under agy), read `../ladamczyk-writing/SKILL.md` and `../ladamczyk-writing/agents/writing-graphic.md` next to this file's folder.

The research step runs in this plugin's `blog-research` agent. Without plugin agents, read `agents/blog-research.md` next to this file and run a general-purpose subagent with that file's body as its instructions.

## Workflow

1. **Read the profile.** If the shared sections or Blog target are empty, run `ladamczyk-writing`'s first-use Q&A for them first.

2. **Research** with the `blog-research` agent, which keeps fetched pages out of the main thread and opens every source it returns. Give it:
   - the topic or notes;
   - the profile's Experience and expertise and Topics to avoid;
   - today's date (`date +%F`, not from memory).

   Show its sources, gaps and flags as they are. The quotes are what step 4 checks claims against. If it flags the topic, let the author decide whether to go on.

3. **Match the blog.** Read two or three existing posts in the Blog target's posts folder. Take their file naming, front matter, heading style, length and how they cite links. The new post must look as if it had always been there.

4. **Draft in the main thread**, in the profile's voice:
   - one clear point, shown through the author's own experience. When a sentence needs an opinion, anecdote or number about the author that neither they nor the profile gave, write `[MY TAKE: <what is missing>]` instead of inventing it; the author fills it or the sentence goes. This covers views and habits too: an "I think", "I'd check" or "I read the diff" they never said is invented, and flagging it under the draft does not make it theirs.
   - sources as inline links where the claim is made;
   - no claim about the world the source quotes do not support.

   Humanize the draft through `ladamczyk-writing`, keeping any `[MY TAKE]` slot, before the author sees it. Then check the humanized text against the source quotes: humanizing rewords sentences, so a claim can drift. Source quotes back claims about the world; claims about the author come from the author or the profile, so keep those without a source. Text in quotation marks attributed to a source must match it word for word: restore it, or drop the quote marks. Drop or reword any claim about the world the quotes do not support, and say which. Iterate with the author until they say it is final. The author's own edits are already human: humanize again only when they ask.

5. **Write the post file** into the posts folder, named and fronted like the existing posts.

6. **Social card** with the `writing-graphic` agent, once no `[MY TAKE]` slot is left: an open slot also blocks the teaser. Give it:
   - the final post text and its sources;
   - size `1200x630`;
   - the style source: the Blog target repo's design doc if there is one (e.g. `DESIGN.md`), otherwise nothing;
   - the blog's image folder and the post's slug.

   It returns 3 variants. The author picks one, optionally with changes, and the agent is called once more with the choice and the feedback. Reference the card from the post's front matter the way existing posts do. The image comes last so no one pays for a picture of a draft that is still changing.

7. **Follow-up.** LinkedIn: unless this run came from `ladamczyk-linkedin`, ask: "Make a LinkedIn teaser for this post?" On yes, invoke `ladamczyk-linkedin` with the blog file path, its public URL (from the Blog target's URL pattern), the final text, the sources with their quotes, and the social card's path and public URL. LinkedIn then skips its own research, attaches the card as the post image, and checks that the URL loads before posting.

   Medium, in every run: ask "Cross-post this to Medium?" On yes, invoke `ladamczyk-medium` with the blog file path, its public URL, the final text, the sources with their verified quotes, and the card's path and public URL. It exports only once the URL loads, so deploy first.

## Input from LinkedIn

When `ladamczyk-linkedin` hands off a published post (its text, sources with quotes and post URL):

- skip step 2: those sources are the research. Call `blog-research` only if the longer post makes claims they do not cover;
- expand the post into the full version. Do not copy it: a blog post that repeats the LinkedIn text gives no reason to click;
- run steps 3–6 as usual, and in step 7 skip the LinkedIn offer;
- **backlink**: once the files are written, tell the author to deploy, then fetch the blog URL. When it loads and the author says "post" in this run, edit the LinkedIn post to add `Full post: <blog URL>` just above its `Sources:` block, through a connected LinkedIn-capable MCP tool that can edit posts (found by what it does, whatever the server is called). If no tool can, give the whole edited post as ready-to-paste text for the author to edit by hand. Do not add the link as a comment: the post keeps every link in one place at its bottom. Then fill the post's Blog slug cell in `~/.local/state/ladamczyk-linkedin/posts.md`.

## Report

End with:

```markdown
Blog: <file path>, <public URL>
Card: <path>
Sources: <n> checked, <n> claims dropped
LinkedIn: <teaser started | declined | post edited | edit paste-ready below | n/a>
Medium: <cross-post started | declined | not installed>
Next: commit and deploy the blog repo.
```

## Do NOT

- Do NOT commit, push or deploy blog files.
- Do NOT publish or comment anything without the "post" go-ahead in this run.
- Do NOT state a claim about the world that no source supports, or one about the author that they did not give.
- Do NOT write the author's profile data into this skill's folder.
