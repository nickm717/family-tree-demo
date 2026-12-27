// The shorter stories. Invented, except for `history`. See tregarth.js for the long one.
import cabins from '../js/live/cabins/cover.webp';
import cabinsBack from '../js/live/cabins/back.webp';
import cabinsFront from '../js/live/cabins/front.webp';
import lucca from '../js/live/lucca/cover.webp';
import luccaBack from '../js/live/lucca/back.webp';
import luccaFront from '../js/live/lucca/front.webp';

const cover = (s, more) => ({ kind: 'cover', art: s.art, title: s.title, text: [s.about], ...more });
const tell = (s, live, scenes) => ({ ...s, scenes: [cover(s, live), ...scenes] });

export const lofoten = tell({
  id: 'lofoten', title: 'A fiddle from Lofoten', year: 1899, years: '1899–1968', places: 'Norway and Nova Scotia', art: 'harbour', cover: cabins, layers: [cabinsBack, cabinsFront],
  about: 'Olav Solheim lost his father to the sea when he was eight. He went to sea all the same, and took a fiddle with him.',
  refs: ['olav', 'peder', 'berit', 'ingrid'], follow: [['#tree/fan/astrid', 'Follow the Solheim line ›']],
}, { live: 'cabins' }, [
  { kind: 'art', art: 'harbour', live: 'boats', kicker: 'February 1907 · Svolvær', title: 'A space on the beach',
    text: ['Every winter the cod came in to Lofoten, and the boats went out to meet them. In February 1907 {p:peder|Peder Solheim} {a:peder-burial-1907|did not come back}.', 'The parish register gives him one line. {p:olav|Olav} was eight.'],
    know: { src: ['norway-par'], unsure: 'The day it happened. The register gives only the month.' } },
  { kind: 'map', kicker: '1899–1927 · The northern seas', title: 'From Svolvær to Lunenburg',
    text: ['{p:olav|Olav} was born at Svolvær, in the Lofoten islands, and went to sea like his father.', 'Olav worked as a deckhand out of Bergen, and sailed for Canada in 1926. {p:berit|Berit Nygard} followed a year later. They married the week she landed.'],
    map: { view: [[-68, 42], [22, 70]], stops: [{ at: 'svolvaer', label: 'Svolvær', note: 'Olav, 1899', side: 'up-left' }, { at: 'bergen', label: 'Bergen', note: 'He sailed in 1926', side: 'down' }, { at: 'lunenburg-ns', label: 'Lunenburg', note: 'Married 1927', side: 'up' }], routes: [['svolvaer', 'bergen'], ['bergen', 'lunenburg-ns']] },
    know: { src: ['norway-par', 'ns-civil'], unsure: 'The name of Olav’s mother. The 1899 baptism page is water-stained where it should be.' } },
  { kind: 'art', art: 'harbour', live: 'fiddle', kicker: '1926 · Lunenburg', title: 'What he carried',
    text: ['{p:olav|Olav} brought two things across the Atlantic: a sea chest and a fiddle.', 'His granddaughter {p:ingrid|Ingrid} has the fiddle now, and teaches on it.'],
    know: { src: ['answers', 'norway-par'], unsure: 'What became of the sea chest.' } },
  { kind: 'record', kicker: 'March 1926 · Bergen', title: 'The label inside',
    text: ['There is a {a:fiddle-1926|repairer’s label} inside the fiddle, dated a month before Olav sailed. He had it mended before he left.'],
    record: { artifact: 'fiddle-1926', mark: 1, rows: [['What', 'A repairer’s label'], ['Where and when', 'Bergen, March 1926'], ['Whose', 'Olav Solheim’s, now Ingrid’s']] },
    know: { src: ['answers'], unsure: 'How old the fiddle is. The label only says when it was mended.' } },
  { kind: 'line', kicker: 'From Lofoten to Maine', title: 'The line that reaches her', text: ['Six generations, most of them within sight of the sea.'],
    line: [['peder'], ['olav', 'berit'], ['nils', 'astrid'], ['ingrid'], ['theo'], ['juniper']], know: { src: ['norway-par', 'ns-civil', 'answers'] } },
  { kind: 'end', title: 'What is still missing', text: ['One name, under a water stain.'], open: ['peder'] },
]);

export const bakery = tell({
  id: 'bakery', title: 'Bread at five', year: 1893, years: '1893–2019', places: 'Tuscany and Boston', art: 'fields', cover: lucca, layers: [luccaBack, luccaFront],
  about: 'Vittorio Marchetti landed in Boston at 18 with a baker’s trade and eleven dollars. Assunta Lenzi waited eight years to join him.',
  refs: ['vittorio', 'assunta', 'aldo', 'renzo'], follow: [['#tree/fan/aldo', 'Follow the Marchetti line ›']],
}, { live: 'lucca' }, [
  { kind: 'record', kicker: '9 April 1912 · Boston', title: 'Line twelve',
    text: ['{p:vittorio|Vittorio} is on {a:vittorio-arrival-1912|the passenger list}, between a mason from Pisa and a seamstress from Lucca. He was going to a cousin on Salem Street.'],
    record: { artifact: 'vittorio-arrival-1912', mark: 2, rows: [['Name', 'Vittorio Marchetti, 18'], ['Last home', 'Lucca'], ['Trade', 'Baker'], ['Going to', 'A cousin, Salem Street']] },
    know: { src: ['vittorio-list', 'lucca-civil'] } },
  { kind: 'art', art: 'lane', live: 'shop', kicker: 'Salem Street · Boston', title: 'The lit window',
    text: ['The family bakery opened on the street that {p:vittorio|Vittorio} had given as his address. In 1934 {a:bakery-ad-1934|its advertisement} promised “Bread at five, and not a minute later.”'],
    know: { src: ['answers', 'vittorio-list'], unsure: 'The year it opened.' } },
  { kind: 'map', kicker: '1912–1920 · Lucca to Boston', title: 'Eight years apart',
    text: ['{p:assunta|Assunta} was 14 when he left. She crossed in 1920 to marry him.'],
    map: { view: [[-76, 32], [18, 56]], stops: [{ at: 'lucca', label: 'Lucca', note: 'Both born here', side: 'up' }, { at: 'boston-ma', label: 'Boston', note: '1912, and 1920', side: 'up' }], routes: [['lucca', 'boston-ma']] },
    know: { src: ['ma-civil', 'answers'], unsure: 'Whether they wrote to each other. No letters have been found.' } },
  { kind: 'art', art: 'lane', live: 'oven', kicker: '1951–2019 · Boston', title: 'Three bakers',
    text: ['Their son {p:aldo|Aldo} took over in 1951. He was famous for refusing to sell yesterday’s bread, and for giving it away.', 'His son {p:renzo|Renzo} ran the bakery until 2019.'],
    know: { src: ['answers', 'ma-civil'], unsure: 'What the bakehouse looked like. The painting is a guess.' } },
  { kind: 'line', kicker: 'From Lucca to Maine', title: 'The line that reaches her', text: ['A miller, three bakers, and Juniper, who likes toast.'],
    line: [['domenico'], ['vittorio', 'assunta'], ['aldo', 'ilaria'], ['renzo'], ['isla'], ['juniper']], know: { src: ['lucca-civil', 'ma-civil', 'answers'] } },
  { kind: 'end', title: 'What is still missing', text: ['Vittorio’s mother has a first name and nothing else.'], open: ['domenico'] },
]);
