# The TAMU content library

All the words on the site live here, not in the application code. The application
reads these files, so the collection can be edited, reviewed, translated or taken
away as ordinary documents without touching a line of TypeScript.

```
content/
├── library/
│   ├── history/         one Markdown file per history article
│   ├── language/        language and Tamu Kyi
│   ├── culture/         festivals, music, dress, food, ritual year
│   ├── spirituality/    pachyu, klepri, pye, death rites
│   ├── homeland/        places, land, villages
│   └── diaspora/        Gurkha service, Britain, India, Hong Kong, North America
├── collections/         the five collection pages (intro, lead, body, theme list)
├── timeline.json        every dated event, with English and Nepali text
├── glossary.json        every term the archive defines, in both languages
└── sources.json         the bibliography (one entry per cited work)
```

## One article, both languages

Each article is one file named after its URL: `content/library/history/ghale-kings.md`
is served at `/library/ghale-kings` and `/ne/library/ghale-kings`.

```markdown
---
slug: ghale-kings
category: History
region: Gurung homeland
regionNe: गुरुङ मातृभूमि
period: Medieval
periodNe: मध्यकाल
reviewed: 28 November 2026
reviewedNe: २८ नोभेम्बर २०२६
evidence: Scholarly interpretation
image: mountains
imageNote: Caption shown under the photograph.
imageNoteNe: तस्बिरमुनि देखिने क्याप्सन।
sources:
  - evans
  - mumford
sourceNote.evans: Chapter on Kohla.
titleEn: ...
summaryEn: ...
titleNe: ...
summaryNe: ...
---

## [en] A section heading

The English paragraph.

## [ne] एउटा शीर्षक

नेपाली अनुच्छेद।
```

Rules the reader enforces:

- The front matter must start and end with `---`.
- Required keys: `slug`, `category`, `region`, `period`, `reviewed`, `evidence`,
  `sources`, `titleEn`, `summaryEn`.
- Every article needs at least one `## [en]` and one `## [ne]` section.
- Keep the two languages in the same order: the first English section is paired
  with the first Nepali section. Translators can work straight down the file.
- Inline markup inside a paragraph: `**bold**`, `*italic*` (or `_italic_`), and
  `[a link](/library/other-chapter)`. Use the asterisk for italics; the reader
  renders both forms and never shows the punctuation.
- `category` is one of `History`, `Language`, `Culture`, `Spirituality`,
  `Homeland`, `Diaspora`, and the file belongs in the matching folder.
- `sources` holds ids from `content/sources.json`; the article page links them.
- `region`, `period` and `reviewed` are shown in English; `regionNe`, `periodNe`
  and `reviewedNe` are shown on `/ne`. Inline `—` and `:` in values are fine;
  only a new line ends a value.

## Adding an article

1. Create the Markdown file in the right shelf, copying the front matter above.
2. Give it a unique `slug` (lower-case, hyphens) and a `category`.
3. Write the sections in both languages.
4. Cite at least one entry from `sources.json`.

Nothing else is needed: the article appears in the library, its collection page,
search, the sitemap and both language routes automatically.

## Editing a collection page

`content/collections/history.json` (and `language`, `culture`, `geography`,
`diaspora`) holds the eyebrow, title, intro, lead, body paragraphs and theme
cards, each in `en` and `ne`. A theme card's `slug` must match an article slug;
the tests check this.

## Timeline and sources

`content/timeline.json` is an ordered list of events. Each has `year`, `sort`
(a sortable number, negative for deep time), `era`, the article `slugs` it links
to, and `en`/`ne` title and text.

`sources.json` is the bibliography: `id`, `author`, `title`, `year`, `url`,
`kind`. Ids are cited by articles, so adding a source means adding an entry here
and referencing its id in the article's `sources` list.

## Glossary

`content/glossary.json` holds one entry per term: `id`, the term in Latin and
Devanagari (`term`, `termNe`), a definition in each language
(`definitionEn`, `definitionNe`), and the article and section that treat it in
full (`article`, `section` — the section is zero-based, matching `#section-0`).
The glossary page links each entry to that passage, so the definitions never
drift from the chapters that carry their sources. A test fails if an entry
points at a missing article or section.

## Audio and video

Recordings live in `public/media/` and are catalogued in `content/media.json`. To play
one between two paragraphs of an article, put a marker on a line of its own:

```markdown
[[media:charitra-tamu-song]]
```

Each entry keeps `id`, `kind` (`audio` or `video`), `src`, `duration`, both languages
(`titleEn`/`titleNe`, `summaryEn`/`summaryNe`, `noteEn`/`noteNe`), and the credit line:
`performer`, `place`, `date`, `rightsHolder`, `licence`, `licenceUrl`, `sourceUrl` and
`sourceLabel`. A video also needs a `poster` image. A recording whose file opens with
silence can set `startAtSeconds`, and playback then begins at that offset the first time
the reader presses play; the duration and scrubber still come from the file. Recordings
play from this site with the browser's own player — there is no third-party embed and no
tracker, and no second set of controls beside it. The player is plain server-rendered
markup, and React does not re-render it (reapplying a media element's attributes reloads
the file and silences playback). The only script involved is `src/lib/media-controls.js`,
inlined into the page head: it moves playback past a silent lead-in the first time the
reader presses the browser's own play control.

`content/listening.json` holds the Listening room. `recordings` lists the ids from
`media.json` that play on `/listening`, in order. `archive` describes the 1917
Berlin discs in both languages (a title, an introduction and a note on access),
and `archiveItems` has one entry per disc: inventory number, label in both
languages, speaker, place, running time and the catalogue link. Those discs are
not played here: the Lautarchiv releases its sound only under a signed use
agreement, so the room lists what exists and links to the archive's own record
for each disc.

The notes carry the honest limits of the clip: where it was recorded, what kind of
performance it is, and what it is not. A marker pointing at an id that does not exist
renders nothing, and a test fails if a marker is unresolved or a file is missing.

## Taking the content elsewhere

The Markdown files are complete documents: each contains the article in English
and Nepali with its metadata and citations. Copy a folder and it remains
readable in any editor, static-site generator or translation tool. The JSON files
are plain UTF-8 and can be imported anywhere without this project.
