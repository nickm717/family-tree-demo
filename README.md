# Family tree demo

A demo of a family tree website: fan and family charts, profiles that say how sure each fact is, documents, a timeline, a map that plays through the years, and stories told scene by scene.

**The family is fictional.** Juniper Fenwick, her relatives, and all their records and documents were invented for this demo. The towns are real, and so are the “wider history” notes in the stories, which link to their sources.

## Run it

Needs Node 22 or later.

    npm install
    npm run dev

`npm test` runs the tests, `npm run validate` checks the data, and `npm run build` makes the site in `dist/`.

To publish it on Vercel, import this repository and deploy. The settings are in `vercel.json`, and there are no environment variables.

## Layout

- `data/`: the research. One file per person in `people/`, with sources, documents (`artifacts.json`), the descendants chart (`chart.json`) and the map (`map/`).
- `src/family/`: the words about this family: page text, stories, map chapters and research notes.
- `src/js/`, `src/styles/`: the viewer, which works for any family. Plain JavaScript, no framework.
- `scripts/`: checks the data and turns it into the two files the viewer loads.

`public/data.json`, `public/mapdata.json` and `public/artifacts/` are made by `npm run build:data`; do not edit them.

## Stories

Each story is a list of scenes in `src/family/`. A scene’s `kind` is one of:

- `cover`, `end`: the first and last. `end` shows an open question about each person it lists.
- `map`: places and the journeys between them. `art`: a drawing. `record`: what a document says.
- `weigh`: two sources that disagree. `house`: who was behind each window. `line`: from an ancestor to today.

Links in the text are `{p:<person id>|words}`, `{k:<chart id>|words}` and `{a:<artifact id>|words}`. `know` gives the sources and says what is unsure. `history` is about the real time and place, and needs a real source. `live` puts a moving painting from `src/js/live/` behind the words.
