// Fills the {{name}} marks in src/index.html with the family’s own words (src/family/page.js).
export function fillPage(html, words) {
  return html.replace(/\{\{(\w+)\}\}/g, (_, name) => {
    if (!Object.hasOwn(words, name)) throw new Error(`index.html asks for “${name}”, which page.js does not have`);
    return words[name];
  });
}

export const familyPage = (words) => ({ name: 'family-page', transformIndexHtml: { order: 'pre', handler: (html) => fillPage(html, words) } });
