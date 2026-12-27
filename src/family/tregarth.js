// The long story, told scene by scene. The family is invented; `history` is real and cites real sources.
// Every kind of scene is explained in the README.
import cover from '../js/live/shore/cover.webp';
import back from '../js/live/shore/back.webp';
import front from '../js/live/shore/front.webp';

const ABOUT = 'A tin miner in Cornwall had five children who grew up, and every one of them left. This is how one of them, meaning to go somewhere else, ended up in Halifax, and how that leads to Juniper.';

export const tregarth = {
  id: 'tregarth', title: 'The one who ran out of money', year: 1834, years: '1834–1958', places: 'Cornwall and Nova Scotia', art: 'shore', cover, layers: [back, front], about: ABOUT,
  refs: ['jory', 'morwenna', 'william', 'edmund', 'loveday', 'jenifer'],
  follow: [['#tree/tregarth/k0', 'See everyone descended from Jory ›'], ['#tree/fan/william', 'William’s ancestors ›']],
  scenes: [
    { kind: 'cover', art: 'shore', live: 'shore', title: 'The one who ran out of money', text: [ABOUT] },

    { kind: 'map', kicker: '1834–1857 · Cornwall', title: 'From the boats to the mine',
      text: ['{p:jory|Jory Tregarth} was born at St Agnes in about 1834, the son of {p:petrok|a fisherman}. By the time he was grown he was a tin miner a few miles inland, at Redruth.', 'He {a:jory-marriage-1857|married there} in September 1857. He signed the register. {p:morwenna|Morwenna Nance}, who was 19, made her mark.'],
      history: { text: 'Cornwall was emptying. By one estimate a quarter of a million people left between 1841 and 1901, many of them miners.', src: [['Cornish diaspora, Wikipedia', 'https://en.wikipedia.org/wiki/Cornish_diaspora']] },
      map: { view: [[-5.75, 50.0], [-4.7, 50.5]], stops: [{ at: 'st-agnes', label: 'St Agnes', note: 'Jory born, about 1834', side: 'up' }, { at: 'redruth', label: 'Redruth', note: 'Married 1857', side: 'down' }], routes: [['st-agnes', 'redruth']] },
      know: { src: ['redruth-bap', 'redruth-cen'], unsure: 'Jory’s birth year is worked out from the age he gave in 1851.' } },

    { kind: 'weigh', kicker: 'How do we know?', title: 'When was Morwenna born?',
      text: ['Two records disagree about {p:morwenna|Morwenna}. One of them is carved in stone.', 'Which would you believe?'],
      weigh: { choices: [
        { title: '1838', from: 'The Redruth baptism register', says: 'Baptised in the spring of 1838.', then: 'She would have been 19 when she married.' },
        { title: '1842', from: 'Her gravestone in Halifax', says: 'Born 1842, died 1914.', then: 'She would have been 15 when she married.' },
      ], best: 0, answer: '1838. The baptism was written down at the time, and the 1841 census has her as a child of three. {a:morwenna-stone|The stone} was cut 76 years later, by people who only had her word for it.' },
      know: { src: ['redruth-bap', 'redruth-cen', 'morwenna-stone'] } },

    { kind: 'map', kicker: '1879–1895 · Leaving', title: 'Four children, three continents',
      text: ['{k:k1|Petroc} went to the copper mines at Moonta, in South Australia. {k:k10|Tamsin} went to Calumet, Michigan. {k:k32|Jacca}, the youngest boy, went to Johannesburg, and died there at 31.', '{p:william|William} left in 1884, at 17. He told his daughter he had been on his way to join Tamsin. In Halifax he ran out of money.'],
      history: { text: 'The mining towns around Moonta drew so many Cornish families that the district became known as Australia’s Little Cornwall.', src: [['Australian Cornish Mining Sites, Wikipedia', 'https://en.wikipedia.org/wiki/Australian_Cornish_Mining_Sites']] },
      map: { view: [[-100, -42], [145, 62]], phone: [[-95, -45], [142, 60]], stops: [{ at: 'redruth', label: 'Redruth', side: 'up-right' }, { at: 'moonta', label: 'Moonta', note: 'Petroc, 1879', side: 'up-left' }, { at: 'calumet', label: 'Calumet', note: 'Tamsin, 1881', side: 'up-left' }, { at: 'halifax-ns', label: 'Halifax', note: 'William, 1884', side: 'down' }, { at: 'johannesburg', label: 'Johannesburg', note: 'Jacca, 1895', side: 'down' }],
        routes: [['redruth', 'moonta'], ['redruth', 'calumet'], ['redruth', 'halifax-ns'], ['redruth', 'johannesburg']] },
      know: { src: ['tregarth-chart', 'loveday-letters', 'redruth-bap'], unsure: 'The years come from the chart Jenifer drew in 1958. Jacca’s burial is probably his, though the clerk wrote “Jack.”' } },

    { kind: 'art', art: 'ship', live: 'crossing', kicker: '1884 · The Atlantic', title: 'William crosses, at seventeen',
      text: ['We know the year {p:william|William} arrived, because he gave it to the census taker in 1911. We do not know the ship.', 'He used to say that he was sick for eight days, and then so hungry that he spent his Michigan money on dinners.'],
      history: { text: 'Steamers from Liverpool called at Halifax with the mail. On her first voyage, in March 1881, the Allan Line’s Parisian took eleven days. We are not suggesting William was aboard.', src: [['Parisian, Norway Heritage', 'https://www.norwayheritage.com/p_ship.asp?sh=paris']] },
      know: { src: ['cen11', 'loveday-letters'], unsure: 'The story about the dinners is Loveday’s, written down forty years later.' } },

    { kind: 'record', kicker: '12 June 1894 · Halifax', title: 'The first trace of him',
      text: ['For ten years there is nothing. Then, in June 1894, {p:william|William} {a:tregarth-marriage-1894|married} {p:clara|Clara Boone}. He was a carpenter in the dockyard by then, and would be for another thirty years.', 'The clerk asked for his parents’ names. That one line is what ties a family in Nova Scotia to a mine in Cornwall.'],
      record: { artifact: 'tregarth-marriage-1894', mark: 4, rows: [['Groom', 'William Tregarth, 27, carpenter'], ['Bride', 'Clara Boone, 24'], ['Married', '12 June 1894, Halifax'], ['Born', 'Cornwall, England'], ['His parents', 'Jory and Morwenna']] },
      know: { src: ['ns-civil'] } },

    { kind: 'house', live: 'porch', kicker: 'June 1911 · Halifax', title: 'Who was at home?',
      text: ['By 1911 there were {a:halifax-census-1911|seven of them in one house}. {p:morwenna|Morwenna} had crossed the ocean at 65, a widow, to live with the son she had last seen when he was 17. Her youngest, {p:jenifer|Jenifer}, followed a year later.'],
      house: [
        { at: 'down1', name: 'Clara', note: 'She ran the house, and later took in lodgers.', ref: 'p:clara' },
        { at: 'down3', name: 'William', note: 'A dockyard carpenter, 44. He still talked about Michigan.', ref: 'p:william' },
        { at: 'down2', name: 'Morwenna', note: 'William’s mother, 73. She had been in Canada for eight years.', ref: 'p:morwenna' },
        { at: 'up3', name: 'Edmund', note: 'Their eldest, 14, and already mending clocks. He is Juniper’s ancestor.', ref: 'p:edmund' },
        { at: 'up1', name: 'Loveday', note: 'Aged 12. The next year she began writing to a cousin in Australia.', ref: 'p:loveday' },
        { at: 'attic', name: 'Jenifer', note: 'William’s sister, 29, a typist. She would draw the family chart.', ref: 'p:jenifer' },
        { at: 'up2', name: 'Piran', note: 'The youngest, 8, named for the patron saint of tin miners.', ref: 'p:piran' },
      ],
      know: { src: ['cen11', 'redruth-bap'], unsure: 'The census gives ages, not birthdays, so a few are a year out. The house is imagined.' } },

    { kind: 'record', kicker: '6 December 1917 · Halifax', title: 'Every clock stopped',
      text: ['{p:edmund|Edmund} was in his shop on Barrington Street. {p:loveday|Loveday}, 18, was on her way to work at the telephone exchange. Thirteen days later she {a:loveday-letter-1917|wrote to her cousin} {k:k3|Keren}, on the other side of the world.'],
      history: { text: 'A ship carrying explosives had collided with another in the harbour, caught fire and blown up. About 1,800 people were killed and 9,000 hurt. Some 1,630 homes were destroyed and 12,000 damaged.', src: [['Halifax Explosion, Wikipedia', 'https://en.wikipedia.org/wiki/Halifax_Explosion'], ['Maritime Museum of the Atlantic', 'https://maritimemuseum.novascotia.ca/what-see-do/halifax-explosion/halifax-explosion-infosheet']] },
      record: { artifact: 'loveday-letter-1917', mark: 2, rows: [['Written', '19 December 1917'], ['The house', '“We have boards where the windows were”'], ['The shop', '“Edmund says every clock in the shop stopped at once”'], ['The family', '“We are all here, which is more than most can say”']] },
      know: { src: ['loveday-letters'], unsure: 'Only her side of the letters survives. Keren kept them; whatever she wrote back is lost.' } },

    { kind: 'record', kicker: '1958 · Halifax', title: 'Jenifer draws it all down',
      text: ['{p:jenifer|Jenifer} never married, and never stopped writing to everyone. In 1958, at 76, she turned over a shipping poster and drew {a:tregarth-chart|the whole family} on the back, from memory and letters.', 'She got {p:rosalind|Rosalind’s} birthday wrong by a year. Almost everything else has checked out.'],
      record: { artifact: 'tregarth-chart', mark: 2, rows: [['Drawn by', 'Jenifer Tregarth'], ['On', 'The back of a shipping poster'], ['Shows', 'Everyone descended from Jory and Morwenna'], ['Found', 'By Callum, folded inside a tide table']] },
      know: { src: ['tregarth-chart', 'answers'] } },

    { kind: 'line', kicker: 'From Jory to Juniper', title: 'The line that reaches her',
      text: ['Seven generations, from a tin mine to a ferry in Maine. {a:tregarth-chart|Jenifer’s chart} and {a:quilt|Rosalind’s quilt} meet at one person: Rosalind herself.'],
      line: [['jory', 'morwenna'], ['william'], ['edmund'], ['rosalind'], ['callum'], ['theo'], ['juniper']],
      know: { src: ['tregarth-chart', 'quilt', 'ns-civil'] } },

    { kind: 'end', title: 'What is still missing', text: ['Three questions this story leaves open. In a real family tree, this is where you would ask the reader to look in their attic.'], open: ['william', 'morwenna', 'jory'] },
  ],
};
