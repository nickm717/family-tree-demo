# Data model

All research data lives in `data/`. The build merges it into `public/data.json` and `public/mapdata.json` (generated, git-ignored). Never edit those two files.

## `data/people/<id>.json`: one file per person

The file name must equal `id`. Ids are short strings such as `jory`.

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Unique id; same as the file name. |
| `name` | string | Full display name, e.g. `Rosalind (Tregarth) Fenwick`. |
| `surname` | string | Optional. Set only when the surname is more than one word, e.g. `Marchetti Fenwick` for `Isla Marchetti Fenwick`. Must be the last words of `name`. |
| `short` | string | Short first-name form used in cards and relationship text (optional, `""` = derive from `name`). |
| `aka` | string | Other names and nicknames, `;`-separated. |
| `b`, `d` | string | Birth / death date as written (`13 Sep 1932`, `about 1931`, `1668`). Empty = unknown. |
| `bp`, `dp` | string | Birth / death place, most specific first (`Redruth, Cornwall, England`). |
| `f`, `m` | string | Father / mother person id, `""` if not in the tree. |
| `spouse` | string[] | Spouse ids (used for step-family links). |
| `conf` | string | Confidence in the identification. See below. |
| `notes` | string[] | The research narrative. One paragraph per entry, plain text. |
| `open` | string[] | Open research questions. Delete an entry (and fold the answer into `notes`) when resolved. |
| `src` | string[] | Source ids from `data/sources.json` supporting this person. |
| `chart` | string | Id of the matching row in the descendants chart (`data/chart.json`), if any. |
| `rel` | string | Override for the computed relationship label (e.g. step-family). Usually `""`. |
| `img` | object or object[] | Optional photos shown in the person's profile, e.g. a headstone. Never a picture of a person. Each is `{ "u": image URL, "cap": caption, "link": page to open on click }`. Images are hotlinked (Find a Grave), not stored here. The build also makes each one an item in the Artifacts tab, dated by the death given in `cap` (or the person’s `d`). |
| `region` | string | Free-text region used for grouping in the Research notes. |
| `known` | string | Optional. Set only for people the family knows personally (a living relative, or someone you spoke to while they were alive). A short reason such as `Juniper’s father`. The confidence score becomes 100% and the profile says so. Leave out (or `""`) for everyone else. |

### Confidence levels (`conf`)

Defined in `data/config.json` (`confidence`): `rec` Official record, `ok` Confirmed (two or more independent sources), `doc` Family record (not yet checked against an outside record), `mid` To confirm, `low` Doubtful. Upgrade a person's `conf` when new evidence arrives, and say what the evidence was in `notes`.

## Shared files

- `data/sources.json`: `{ "<sourceId>": "<full citation>" }`. Cite with ids in a person's `src`.
- `data/source-types.json`: `{ "<sourceId>": { "type": "<type>", "origin": "<origin>" } }`, one entry for every id in `sources.json`. `type` is one of `primary` (census, civil or church register, or an image of one), `derivative` (index, transcription, obituary, Find a Grave), `published` (county history, society publication, biography), `family` (baby book, a relative’s answers) or `tree` (someone’s online tree, such as Ancestry or the FamilySearch Family Tree). `origin` is a short string that groups sources which are not independent of each other: two Ancestry exports share one origin, while a census and a marriage register do not. Sources with the same origin count once when scoring corroboration. When you add a source to `sources.json`, add its type and origin here; `npm run validate` fails if an entry is missing, the type is not one of the five, or the origin is empty, and warns about entries for sources that no longer exist.
- `data/chart.json`: the descendants chart, rows of `[id, parentId, name, dates, spouse, note, sheet, direct]`. `data/klink.json` maps chart ids to person ids (`{"k0": "jory"}`). The founder of the chart is always `k0`, and `direct` is 1 for the home person’s own line.
- `data/config.json`: `rootId` (the home person), `confidence` labels (`[label, css class, description]`), `sides` (the two family-line labels).

## Artifacts: `data/artifacts.json` and `data/artifacts/`

The documents, records and published works in the Artifacts tab, on the timeline and on profiles. The order in the file does not matter; the site sorts by `date`, undated last. Headstones are not listed here: the build adds them from people’s `img`.

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Lower-case letters, numbers and hyphens. It is part of the item’s link, so do not change it. Ids starting `headstone-` are kept for the build. |
| `title` | string | What it is, in plain words. |
| `date` | string | As written, like `28 Sep 1893`, `about 1871` or `1915–1967`. The first year places it. `""` if not known. |
| `place` | string | `""` if not known. |
| `kind` | string | `record`, `family`, `published` or `headstone`. |
| `people` | string[] | Person ids, or `k:<chartId>` for someone only on the descendants chart. Each person listed gets the item on their profile, and they decide its side of the family. |
| `src` | string[] | Source ids, at least one. |
| `says` | string | Optional. What the document says. |
| `matters` | string | Optional. Why it matters. |
| `link` | string | Optional. Where to find it online. |
| `image` | string | Optional. File name of a scan in `data/artifacts/`. It replaces the label card. |

- **No pictures of people**, here or anywhere else in the viewer. Headstones, documents and scans are fine.
- Check the archive’s reuse terms before adding its image.

## Confidence score

Each person gets a percentage score, shown only in the person's profile (not on cards, the tree, search or the map), with a short plain-language explanation of how it was reached. It is generated by `npm run build:data` into `public/data.json` under `scores`; nothing is stored in `data/people/`. The weights live in the `WEIGHTS` object in `scripts/lib/confidence.mjs`.

It is an evidence score, not a statistical probability. The hand-set `conf` field stays as it is and chooses the band, so a score never contradicts a label set deliberately:

| `conf` | Starts at | Never below | Never above |
|---|---|---|---|
| `rec` | 85 | 80 | 98 |
| `ok` | 78 | 72 | 92 |
| `doc` | 45 | 35 | 62 |
| `mid` | 32 | 22 | 45 |
| `low` | 12 | 5 | 25 |

Evidence then moves the score within the band:

- Best source type in `src`: primary +10, derivative +6, published +4, family +2, tree 0.
- Corroboration: +5 for each distinct `origin` beyond the first, up to +10.
- Birth: +3 for a four-digit year in `b`, +2 for a `bp`.
- Death: +2 if `d` or `dp` is set. A missing death is never penalised, since the tree includes living relatives.
- Parents: +3 if `f` or `m` points to someone in the tree.
- Open questions: −2 for each entry in `open`, down to −6.

The result is rounded and never exceeds 99, with one exception: a person with a non-empty `known` field scores 100% and the explanation names the reason, whatever their sources say. A person with no usable source gets no source or corroboration points, and the explanation says no source is recorded. A missing or unrecognised `conf` is scored as `doc`. People who are only on the descendants chart have no score.

## Map data: `data/map/`

The map is **maintained separately from the person files**. Changing a person's birthplace does not move them on the map; edit the map files too.

- `places.json`: `{ "<placeKey>": [label, lat, lon, kind] }`. The last part of the label is the state or country. `kind` is `t` town, `c` county, `r` region or `n` country. A country outside Europe and the Americas goes in `FAR` in `src/js/map-groups.js`, and a European one that is missing goes in `EUROPE`.
- `people.json`: `{ "p:<personId>": { n, br, g, b, d } }` (name, branch, group, birth year, death year).
- `events.json`: rows `[type, year, approximate(0|1), placeKey, "p:<personId>", label, conf]`. `type` is `b` birth, `d` death, `r` record/residence.
- The Timeline tab shows every row of `events.json`. For births and deaths it takes “about”, “before” or “after” from the person’s own `b` or `d`, and says “about” if the person’s page has no matching year.
- `lines.json`: moves, rows `[type, fromPlace, toPlace, fromYear, toYear, "p:<personId>"]`. `l` = life move, `g` = generation link.
- `kplace.json`: Chart places `{ "<chartId>": { bp, dp, conf, note } }`.

`npm run validate` checks person files, sources, confidence values, ancestry cycles, `klink`/`chart` links, artifacts (ids, people, sources, kinds and that each named scan exists), and every map reference (places, `p:<personId>` and `k:<chartId>` refs). Map refs use `p:` for people and `k:` for Chart entries.

## Stories

Each story is an object in `src/family/`, listed in `told.js`. The demo’s `tregarth.js` has one of nearly every kind of scene.

- `id` is part of the link: `#stories/<id>/<scene>`. `year` is when the account begins, which places it on the timeline.
- `refs` are the people it is about, and `follow` the links at its end, as `[address, words]`.
- `art` is a drawing from `src/js/story-art.js`. For a painted cover, give `cover` and `layers` (`[back, front]`) as well, made by `art/render/cover.py`. The two layers part as the page scrolls. Leaning a phone looks across the covers and the live paintings (`src/js/tilt.js`); an iPhone asks permission when a story is opened.
- `scenes`: the first is a `cover` and the last an `end`. In between, `kind` is one of:
  - `map`: `view` is a box, `stops` are places from `places.json`, and `routes` join them in order.
  - `record`: what a document says, in `rows`; `mark` is the row to highlight, counted from 0.
  - `weigh`: two sources that disagree. `best` is the one you believe, counted from 0.
  - `house`: who was behind each window: `attic`, `up1`–`up3`, `down1`–`down3`.
  - `line`: from an ancestor to today, one row for each generation.
  - `art`: a drawing. `then`: the same street at two times.
  - `end` shows the first `open` question of each person it lists.
- Links in the text are `{p:<person id>|words}`, `{k:<chart id>|words}` and `{a:<artifact id>|words}`.
- `know` says how you know: `src` are source ids, and `unsure` is what is not certain. Every scene but the first and last needs it.
- `history` is about the time or place and not the family. It needs its own source link.
- `live` puts a moving painting behind the words, on any scene but a map; see `src/family/live.js` for the nine choices. It takes the place of a record or a line, so give those scenes no painting. `art/README.md` says how to make another.

`npm test` checks that every person, document, source and place a story names exists.
