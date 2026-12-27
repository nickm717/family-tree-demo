# Make it your family’s

## 1. Decide who can see it

A family tree has details of living people: names, birth dates, relatives.

- **Make your copy of this repository private.** Anyone can read the files in a public one, whatever the website shows.
- **The website has no password.** Search engines are asked to leave it out, but anyone with the address can open it. Before you add living people, put a password in front of it (your host may offer one), or leave their details out.

## 2. Start your tree

    npm install
    npm run new-family -- "Rosa Ellen Park" --father "Samuel Park" --mother "Ana (Ruiz) Park" --born "4 May 2020" --their her
    npm run dev

Put a birth surname in brackets, as in `Ana (Ruiz) Park`. `--their` is `her`, `his` or `their`.

This deletes the demo family and leaves one person and their parents. It only works while the demo is still there, so it can never delete your own research.

## 3. Add people

    npm run new-person -- grandpa-joe "Joseph Park"

This makes `data/people/grandpa-joe.json`. Fill in what you know, and use words like `about 1931` when you are not sure. To join him to the tree, open his child’s file, `data/people/father.json`, and set `"f": "grandpa-joe"`. (`"m"` is for a mother.)

`conf` says how sure you are, from `rec` (an official record) to `low` (doubtful). The site turns it, and your sources, into a percentage on each profile.

## 4. Add sources

In `data/sources.json`, give each source a short name and say what it is:

    "census-1950": "United States census, 1950, Fresno, California."

Then give it a type in `data/source-types.json`:

    "census-1950": { "type": "primary", "origin": "census-1950" }

Now anyone can have `"src": ["census-1950"]`.

## 5. Put them on the map

The map has files of its own, in `data/map/`. For each person, add:

1. The place, in `places.json`: `"fresno": ["Fresno, California", 36.75, -119.77, "t"]`
2. The person, in `people.json`: `"p:grandpa-joe": { "n": "Joseph Park", "br": "mo", "g": "anc", "b": 1931, "d": null }`
3. What happened, in `events.json`, in order of year: `["b", 1931, 0, "fresno", "p:grandpa-joe", "", "doc"]`

Then open `src/family/map.js` and set the years the map covers and the area it opens on. It starts on the North Atlantic, so a town in California is off the left edge until you change it.

## 6. Make it yours

- `src/family/page.js` and `notes.js`: the words on the pages.
- `src/family/told.js`: your stories. The demo’s are good examples; find them in the original template under `src/family/`.
- `data/artifacts.json`: letters, certificates and other documents, with scans in `data/artifacts/`. Check an archive’s terms before using its images.

Every field is explained in [DATA-MODEL.md](DATA-MODEL.md). Run `npm run validate` as you go; it says which file has a mistake.

## 7. Put it online

Import your repository into [Vercel](https://vercel.com/new) and deploy. `vercel.json` has the settings. Any host that can run `npm run build` and serve the `dist` folder will do.
