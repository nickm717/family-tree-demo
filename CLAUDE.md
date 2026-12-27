# Family tree demo

This repository is **public**. The family in it is invented. Never add anything about a real family, in data, code, comments, tests or commit messages.

- Research data is in `data/`, words about the family are in `src/family/`, and the viewer (`src/js/`, `src/styles/`, `src/index.html`) names no one.
- Never edit `public/data.json`, `public/mapdata.json` or `public/artifacts/`; `npm run build:data` makes them.
- Every invented source ends with “(Invented for this demo.)”. `history` notes in stories are real and cite real sources.
- No pictures of people. Keep the “Demo” label.
- Every link goes through `src/js/nav.js` and `routes.js`; old links must keep working.
- Run `npm test` and `npm run build` before committing.
