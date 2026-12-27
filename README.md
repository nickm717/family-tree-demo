# Family tree template

A family tree website you can make your own: fan and family charts, profiles that say how sure each fact is, documents, a timeline, a map that plays through the years, and stories told scene by scene.

**The family is fictional.** Juniper Fenwick, her relatives, and all their records and documents were invented to show how it works. The towns are real, and so are the “wider history” notes in the stories, which link to their sources.

[See the demo](https://family-tree-demo-neon.vercel.app)

Trying out: a [3D version of the fan](https://family-tree-demo-neon.vercel.app/#tree/depth), also in the menu under the site’s name. Press someone, and the whole family stands up as panels, the past at the back. Drag to move through time and across to other lines. A phone shows one person with their parents and child; swipe down for the past, up for the present.

## Use it for your family

1. Press **Use this template** on GitHub, and choose **Private**. Family trees have details of living people.
2. Follow [docs/YOUR-FAMILY.md](docs/YOUR-FAMILY.md). One command replaces the demo family with yours.

You will edit text files, and need Node 22 or later. You do not need to write code.

## Commands

- `npm run dev`: see it on your computer. Run `npm install` first.
- `npm run new-family`: replace the demo with your family.
- `npm run new-person -- <id> "<Name>"`: add someone.
- `npm run validate`: check the data. `npm test`: check everything.
- `npm run build`: make the site in `dist/`.

## Layout

- `data/`: the research. One file per person in `people/`, with sources, documents (`artifacts.json`), the descendants chart (`chart.json`) and the map (`map/`).
- `src/family/`: the words about this family: page text, stories, map chapters and research notes.
- `src/js/`, `src/styles/`: the viewer, which works for any family. Plain JavaScript, no framework.
- `art/`: the scripts that made the paintings, for making your own.
- `starter/`: what `new-family` begins with.
- `docs/`: how to make it yours, and what every field means.
- `scripts/`: checks the data and turns it into the two files the viewer loads.

`public/data.json`, `public/mapdata.json` and `public/artifacts/` are made by `npm run build:data`; do not edit them.

## Credits

Coastlines are from [Natural Earth](https://www.naturalearthdata.com/), which is in the public domain. The paintings and documents are original. The paintings show imagined places.

## License

[MIT](LICENSE). Use it, change it and share it; keep the copyright notice.
