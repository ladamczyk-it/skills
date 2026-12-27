---
name: ladamczyk-writing
description: The author's shared writing base for ladamczyk-linkedin, ladamczyk-blog and ladamczyk-medium, e.g. `ladamczyk-writing [text to humanize]`. Owns the author's profile (mission, audience, voice and style, experience), runs the first-use Q&A that fills it, humanizes a draft in the author's own voice through the humanizer skill, and provides the writing-graphic agent for post images, blog social cards and Medium covers. Use whenever a draft by or for the author needs to sound like them, the user says "humanize this in my voice", or wants to set up or change their writing profile, even if they never say "writing".
argument-hint: '[text to humanize]'
---

# ladamczyk-writing

What `ladamczyk-linkedin`, `ladamczyk-blog` and `ladamczyk-medium` share: the author's profile, the humanize step and the image agent. Each of those skills invokes this one rather than keeping its own copy, so the voice stays the same on every channel.

Invoked on its own with text, it humanizes that text in the author's voice (see _Humanize_). With no text, it shows the profile's empty sections and offers to fill them.

## Profile

`~/.config/ladamczyk-writing/profile.md`, written by the author and read every run. It lives outside the skill because the skill is published and the author's data is not.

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

<!-- ladamczyk-linkedin: one RSS/Atom URL per line; plus own GitHub user / npm scope for own-work topics -->

## Blog target

<!-- ladamczyk-blog: repo path, posts folder, image folder, public URL pattern -->

## Medium target

<!-- optional, ladamczyk-medium: handle or profile URL, default publication,
canonical strategy (default blog-first), image policy (default always-caption-ai),
paywall preference, AI-disclosure phrasing -->
```

Shared sections: Mission, Audience, Post aims, Voice and style, Experience and expertise, Topics to avoid. Sources belongs to `ladamczyk-linkedin`, Blog target to `ladamczyk-blog` and Medium target to `ladamczyk-medium`. Each skill asks for its own section the first time it needs it.

**First use of any setting: ask, then save.** When the profile is missing, or a section a step needs is empty, stop and run a short Q&A with the author before that step. Ask in rounds, several questions at a time, each with a suggested answer the author can accept with "yes". Base the suggestions on what you can find: a CV or personal-site repo in the working directory or its siblings (about page, blog author file, product docs), and the author's public GitHub or npm profile. Ask for:

- Mission, Audience and Post aims: who should read the author's writing, and what they should think of the author afterwards;
- Voice and style: tone, person (I/we), what to avoid, and 2–3 past posts to use as examples;
- Experience and expertise: the areas the author can speak about first-hand;
- Topics to avoid;
- Sources (only for `ladamczyk-linkedin`): the RSS/Atom feeds to watch, and the GitHub user or npm scope for own-work topics;
- Blog target (only for `ladamczyk-blog`): repo path, posts folder, image folder, public URL pattern;
- Medium target (only for `ladamczyk-medium`, optional): the fields in the template above.

Write each answer into the profile as soon as the author confirms it, then go on with the run. Later runs read the profile and do not ask again. To change a setting, the author edits the file or asks for that one section again. Guessing these settings gives writing in the wrong voice, which is worse than no writing at all.

## Humanize

For a draft the author wrote by hand, humanizing is opt-in: run it only when they ask.

Drafts go through the `humanizer` skill (blader/humanizer, installed as this plugin's dependency), which strips the patterns that make text read as AI-written. Invoke it, and do not copy its rules here, so that upstream fixes reach this skill.

- Give it the draft and the profile's Voice and style section, rules and example posts both, as the writing sample ("humanize this in my voice"). Without a sample it returns neutral prose, not the author's voice.
- Ask for the finished text only. Show the humanized text, not humanizer's list of edits.
- humanizer handles English only. For text in any other language, skip it and say one line: `humanizer skipped: English only`.
- If the skill is not available (e.g. not installed), say so in one line and go on with the unhumanized text.

Humanizing rewords sentences, so a sourced claim can drift from what its source supports. When the text cites sources, the calling skill re-checks claims after this step. When invoked on its own, say so in one line if the text makes factual claims.

## Agents

`agents/writing-graphic.md` renders the LinkedIn post image (1080×1350), the blog social card (1200×630) and the Medium cover (1400×788). Calling skills use it as the `writing-graphic` agent. If plugin agents are not available (e.g. under agy), read `../ladamczyk-writing/agents/writing-graphic.md` from the calling skill's folder and run a general-purpose subagent with that file's body as its instructions.

## Do NOT

- Do NOT write the author's profile data into this skill's folder.
- Do NOT copy humanizer's rules into this skill; invoke it.
