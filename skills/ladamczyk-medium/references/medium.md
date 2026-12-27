# Medium rules

Reviewed 2026-12-27. Medium's sites refuse automated fetches (403), so these come from search-engine extracts of the linked pages. Open the page before relying on a rule that decides something expensive. Lines marked _author_ are the author's own policy, stricter than or in addition to Medium's.

## Canonical URL

- Every cross-post carries the original's URL as canonical. _author_: the original is live (HTTP 200) before export.
- **Importer** (preferred): profile menu → Stories → Import a story → paste the URL → Import. It sets the canonical link and backdates the story to the original date. Then check the result: captions, alt text and code blocks can be lost.
- **By hand**: in the editor, `⋯` → More settings → Advanced Settings → "This story was originally published elsewhere" → enter the URL → save.
- Verify after publishing: the page source's `rel="canonical"` shows the blog URL.
- Sources: <https://help.medium.com/hc/en-us/articles/360033930293-Set-a-canonical-link>, <https://help.medium.com/hc/en-us/articles/214550207-Importing-a-post-to-Medium>

## Images

- JPG, PNG or GIF, at most 25 MB, at least 600px wide; 1192px or wider unlocks all placements. Cover: 1400x788 (16:9), 1200x630 accepted.
- AI-generated images must have a caption that says so.
- _author_ (`always-caption-ai`, the default): the same for AI-assisted graphics, including `writing-graphic`'s AI-written HTML/SVG. Each needs a caption naming the AI generation or assistance **and** descriptive alt text. A missing one is a **blocker**. A caption that only describes the picture does not count.
- Only the author's own photos and manual screenshots go without the AI caption (alt text still recommended: warning).
- External images need the author's confirmation of the licence and the attribution to show. Unconfirmed, or unknown origin: **blocker**; ask.
- Sources: <https://help.medium.com/hc/en-us/articles/215679797-Using-images>, <https://help.medium.com/hc/en-us/articles/22576852947223-Artificial-Intelligence-AI-content-policy>

## AI writing and the paywall

- Medium is for human storytelling. AI-generated writing cannot be paywalled in the Partner Program; doing so risks removal from the paywall or from the programme.
- AI-assisted text must be disclosed, within the first two paragraphs. Undisclosed, it gets Network Only distribution (own followers only). Spelling and grammar checkers, outlining help and fact checking need no disclosure.
- When the author says AI wrote or substantially reworked part of the text and no disclosure is in the first two paragraphs: warn about Network Only and the paywall risk, and offer a sentence (the profile's phrasing if set) for them to add.
- Sources: <https://help.medium.com/hc/en-us/articles/22576852947223-Artificial-Intelligence-AI-content-policy>, <https://help.medium.com/hc/en-us/articles/31090080813591-Content-eligible-for-the-paywall-policy>

## Disclosure of money and promotion

- Affiliate links are allowed only when the post discloses them (US FTC rule); a sentence in the footer satisfies Medium. _author_: put it before the first such link.
- No third-party advertising or sponsorships. A story whose main purpose is selling, including content marketing, is not eligible for General distribution.
- Source: <https://policy.medium.com/medium-rules-30e5502c4eb4>

## Distribution tiers

- **Network Only**: followers and subscribers. Where rule-breaking-adjacent, undisclosed-AI, clickbait and about-Medium stories end up.
- **General**: matched to readers by interest.
- **Boost**: curators pick high-quality stories; it cannot be requested or appealed.
- Source: <https://help.medium.com/hc/en-us/articles/360006362473-Medium-s-Distribution-Guidelines-How-curators-review-stories-for-Boost-General-and-Network-Distribution>

## Metadata and formatting

- Title and subtitle say what the post delivers; no clickbait.
- At most 5 topics, each accurate. More than 5, or unrelated popular ones, is a warning.
- Code is in code blocks, not inline text or screenshots; check each after import or paste.
- Sources: <https://help.medium.com/hc/en-us/articles/214741038-Using-topics>, <https://help.medium.com/hc/en-us/articles/215194537-Using-the-story-editor>

## Publishing

- Medium issues no new API integration tokens. Publishing is by hand, through the importer or <https://medium.com/new-story>. The editor does not render pasted Markdown: copy from a rendered preview.
- Source: <https://help.medium.com/hc/en-us/articles/213480228-API-Importing>

## Pre-publish checklist

- [ ] canonical set and pointing at the live original (original post: left as is)
- [ ] every AI image captioned, every image with alt text
- [ ] AI and affiliate disclosures in place
- [ ] title, subtitle, at most 5 topics
- [ ] code blocks and links intact
- [ ] paywall choice matches the AI policy above
