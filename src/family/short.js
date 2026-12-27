// The shorter stories. Invented, except for `history`. See tregarth.js for the long one.
import harbour from '../js/live/harbour/cover.webp';
import harbourBack from '../js/live/harbour/back.webp';
import harbourFront from '../js/live/harbour/front.webp';
import quay from '../js/live/quay/cover.webp';
import quayBack from '../js/live/quay/back.webp';
import quayFront from '../js/live/quay/front.webp';
import mill from '../js/live/terrace/dusk.webp';

const cover = (s, more) => ({ kind: 'cover', art: s.art, title: s.title, text: [s.about], ...more });
const tell = (s, live, scenes) => ({ ...s, scenes: [cover(s, live), ...scenes] });

export const lofoten = tell({
  id: 'lofoten', title: 'A fiddle from Lofoten', year: 1899, years: '1899–1968', places: 'Norway and Nova Scotia', art: 'harbour', cover: harbour, layers: [harbourBack, harbourFront],
  about: 'Olav Solheim lost his father to the sea when he was eight. He went to sea all the same, and took a fiddle with him.',
  refs: ['olav', 'peder', 'berit', 'ingrid'], follow: [['#tree/fan/astrid', 'Follow the Solheim line ›']],
}, { live: 'harbour', quiet: true }, [
  { kind: 'map', kicker: '1899–1927 · The northern seas', title: 'From Svolvær to Lunenburg',
    text: ['{p:olav|Olav} was born at Svolvær, in the Lofoten islands. In February 1907 his father, {p:peder|Peder}, {a:peder-burial-1907|did not come back} from the winter fishing.', 'Olav worked as a deckhand out of Bergen, and sailed for Canada in 1926. {p:berit|Berit Nygard} followed a year later. They married the week she landed.'],
    map: { view: [[-68, 42], [22, 70]], stops: [{ at: 'svolvaer', label: 'Svolvær', note: 'Olav, 1899', side: 'up-left' }, { at: 'bergen', label: 'Bergen', note: 'He sailed in 1926', side: 'down' }, { at: 'lunenburg-ns', label: 'Lunenburg', note: 'Married 1927', side: 'up' }], routes: [['svolvaer', 'bergen'], ['bergen', 'lunenburg-ns']] },
    know: { src: ['norway-par', 'ns-civil'], unsure: 'The name of Olav’s mother. The 1899 baptism page is water-stained where it should be.' } },
  { kind: 'record', kicker: 'March 1926 · Bergen', title: 'The label inside',
    text: ['The fiddle has a {a:fiddle-1926|repairer’s label} inside it, dated a month before Olav sailed. His granddaughter {p:ingrid|Ingrid} teaches on it now.'],
    record: { artifact: 'fiddle-1926', mark: 1, rows: [['What', 'A repairer’s label'], ['Where and when', 'Bergen, March 1926'], ['Whose', 'Olav Solheim’s, now Ingrid’s']] },
    know: { src: ['answers'], unsure: 'How old the fiddle is. The label only says when it was mended.' } },
  { kind: 'line', kicker: 'From Lofoten to Maine', title: 'The line that reaches her', text: ['Six generations, most of them within sight of the sea.'],
    line: [['peder'], ['olav', 'berit'], ['nils', 'astrid'], ['ingrid'], ['theo'], ['juniper']], know: { src: ['norway-par', 'ns-civil', 'answers'] } },
  { kind: 'end', title: 'What is still missing', text: ['One name, under a water stain.'], open: ['peder'] },
]);

export const bakery = tell({
  id: 'bakery', title: 'Bread at five', year: 1893, years: '1893–2019', places: 'Tuscany and Boston', art: 'shore', cover: quay, layers: [quayBack, quayFront],
  about: 'Vittorio Marchetti landed in Boston at 18 with a baker’s trade and eleven dollars. Assunta Lenzi waited eight years to join him.',
  refs: ['vittorio', 'assunta', 'aldo', 'renzo'], follow: [['#tree/fan/aldo', 'Follow the Marchetti line ›']],
}, { live: 'quay' }, [
  { kind: 'record', kicker: '9 April 1912 · Boston', title: 'Line twelve',
    text: ['{p:vittorio|Vittorio} is on {a:vittorio-arrival-1912|the passenger list}, between a mason from Pisa and a seamstress from Lucca. He was going to a cousin on Salem Street.'],
    record: { artifact: 'vittorio-arrival-1912', mark: 2, rows: [['Name', 'Vittorio Marchetti, 18'], ['Last home', 'Lucca'], ['Trade', 'Baker'], ['Going to', 'A cousin, Salem Street']] },
    know: { src: ['vittorio-list', 'lucca-civil'] } },
  { kind: 'map', kicker: '1912–1920 · Lucca to Boston', title: 'Eight years apart',
    text: ['{p:assunta|Assunta} was 14 when he left. She crossed in 1920 to marry him.', 'Their son {p:aldo|Aldo} took over the bakery in 1951, and his son {p:renzo|Renzo} ran it until 2019. The bread was ready at five every morning, and {a:bakery-ad-1934|the advertisement} said so.'],
    map: { view: [[-76, 32], [18, 56]], stops: [{ at: 'lucca', label: 'Lucca', note: 'Both born here', side: 'up' }, { at: 'boston-ma', label: 'Boston', note: '1912, and 1920', side: 'up' }], routes: [['lucca', 'boston-ma']] },
    know: { src: ['ma-civil', 'answers'], unsure: 'Whether they wrote to each other. No letters have been found.' } },
  { kind: 'line', kicker: 'From Lucca to Maine', title: 'The line that reaches her', text: ['A miller, three bakers, and Juniper, who likes toast.'],
    line: [['domenico'], ['vittorio', 'assunta'], ['aldo', 'ilaria'], ['renzo'], ['isla'], ['juniper']], know: { src: ['lucca-civil', 'ma-civil', 'answers'] } },
  { kind: 'end', title: 'What is still missing', text: ['Vittorio’s mother has a first name and nothing else.'], open: ['domenico'] },
]);

export const crete = tell({
  id: 'crete', title: 'Six months in Lowell', year: 1890, years: '1890–2019', places: 'Crete and Massachusetts', art: 'lane', cover: mill, layers: [mill],
  about: 'One left the mountains of Crete for the textile mills. Another came to visit an aunt for six months, and stayed for sixty-three years.',
  refs: ['manolis', 'chrysoula', 'despina', 'stavros'], follow: [['#tree/fan/stavros', 'Follow the Kallistakis line ›']],
}, { live: 'terrace' }, [
  { kind: 'weigh', kicker: '1913–1938 · Lowell', title: 'Emmanuel, or Manolis?',
    text: ['{p:manolis|Manolis} left Sfakia for the Lowell mills in 1913. For years the records there seem to be about somebody else.', 'Which name would you search for?'],
    weigh: { choices: [
      { title: 'Emmanuel', from: 'The Lowell city directory', says: 'Kallis, Emmanuel. Loom fixer, listed every year to 1931.', then: 'It is how the mill’s clerk wrote him down.' },
      { title: 'Manolis', from: 'The family', says: 'Manolis Kallistakis, to everyone who knew him.', then: 'It is in the directory only from 1932.' },
    ], best: 1, answer: 'His own name goes on the tree, but search for both. {a:kallis-directory|The directory} is about one man: same street, same trade, and the names never appear together.' },
    know: { src: ['lowell-dir', 'answers'], unsure: 'Why he took his full name back.' } },
  { kind: 'map', kicker: '1913–1956 · Crete to Lowell', title: 'Three journeys, forty-three years',
    text: ['{p:chrysoula|Chrysoula} married Manolis at Lowell in 1925. {a:wedding-cloth-1925|Her wedding cloth} is still in the family.', 'In 1956 {p:despina|Despina} came from Chania to see an aunt. She met their son {p:stavros|Stavros}, who ran the projector at the cinema.'],
    map: { view: [[-78, 26], [32, 58]], stops: [{ at: 'chania', label: 'Crete', note: '1913, 1925 and 1956', side: 'up-left' }, { at: 'lowell-ma', label: 'Lowell', note: 'Massachusetts', side: 'up' }], routes: [['chania', 'lowell-ma']] },
    know: { src: ['answers', 'ma-civil'], unsure: 'Which aunt.' } },
  { kind: 'line', kicker: 'From Crete to Maine', title: 'The line that reaches her', text: ['Two families from the same island, who met in a cinema four thousand miles away.'],
    line: [['manolis', 'chrysoula'], ['stavros', 'despina'], ['eleni'], ['isla'], ['juniper']], know: { src: ['ma-civil', 'answers'] } },
  { kind: 'end', title: 'What is still missing', text: ['Crete has hardly been started.'], open: ['manolis', 'iordanis'] },
]);

export const names = tell({
  id: 'names', title: 'Where her names come from', year: 1932, years: '1932–2024', places: 'Halifax and Portland', art: 'names',
  about: 'Juniper’s middle name belongs to her great-grandmother, who sewed the whole family into a quilt and left one square blank.',
  refs: ['rosalind', 'lilias'], follow: [['#tree/fan/rosalind', 'Follow the Tregarth line ›']],
}, {}, [
  { kind: 'record', kicker: '1978–1981 · Halifax', title: 'Forty-two squares',
    text: ['{p:rosalind|Rosalind} was named for a play her mother, {p:lilias|Lilias}, was fond of teaching. Between 1978 and 1981 she sewed {a:quilt|a quilt} with a name and a year on each square.', 'The first says Rosalind. The last is blank, with a pin still in it.'],
    record: { artifact: 'quilt', mark: 2, rows: [['Made by', 'Rosalind Fenwick, 1978–1981'], ['Squares', 'Forty-two'], ['The last one', 'Blank, with a pin still in it']] },
    know: { src: ['quilt', 'answers'], unsure: 'What the blank square was for. The family has decided that it is Juniper’s.' } },
  { kind: 'line', kicker: 'Four generations', title: 'From Rosalind to Juniper Rosalind', text: ['The name skipped two generations and came back.'],
    line: [['rosalind'], ['callum'], ['theo'], ['juniper']], know: { src: ['quilt', 'answers'] } },
  { kind: 'end', title: 'What is still missing', text: ['Another name on the quilt has a question beside it.'], open: ['hattie'] },
]);
