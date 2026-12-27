# Family tree

A family tree website: research in `data/`, words about the family in `src/family/`, and a viewer (`src/js/`, `src/styles/`, `src/index.html`) that works for any family and names no one. See `docs/YOUR-FAMILY.md` and `docs/DATA-MODEL.md`.

- In the public template the family is invented. Never add anything about a real family to it, in data, code, comments, tests or commit messages.
- If this copy is for a real family, keep the repository private and do not research living people.
- Do not invent facts about a real family. If something is unverified, set `conf` to `mid` or `low` and say why in `notes`.
- Never edit `public/data.json`, `public/mapdata.json` or `public/artifacts/`; `npm run build:data` makes them.
- When you add a source to `data/sources.json`, add its type to `data/source-types.json`.
- The map (`data/map/`) is separate from people; update both.
- No pictures of people. Headstones, documents and scans are fine.
- Paintings (`src/js/live/<scene>/`) are generated: change the script in `art/render/` and run `art/make.sh`. They show imagined places, never people.
- Every link goes through `src/js/nav.js` and `routes.js`; old links must keep working.
- A new key in `src/family/` needs adding to `starter/` too.
- Run `npm test` and `npm run build` before committing.
