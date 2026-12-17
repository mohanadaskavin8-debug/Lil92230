import coverRoty from '@/assets/cover-roty.webp';
import coverFreeTheMen from '@/assets/cover-free-the-men.webp';
import lil9Duo from '@/assets/lil9-duo.webp';
import lil9Maybach from '@/assets/lil9-maybach.webp';
import memorialJojo from '@/assets/memorial-jojo.webp';
import memorialGremz from '@/assets/memorial-gremz.webp';

/* ------------------------------------------------------------------ */
/*  Everything the site says lives here. To change the latest song,   */
/*  edit LATEST below: the hero, the "New single" section, the video  */
/*  list and the floating player all read from it.                    */
/* ------------------------------------------------------------------ */

export const LINKS = {
  spotify: 'https://open.spotify.com/artist/1DgcL6YBYJhkbWMXvzqlod',
  apple: 'https://music.apple.com/ca/artist/lil-9/1685127697',
  instagram: 'https://www.instagram.com/lil9_2230',
  youtube: 'https://www.youtube.com/@2230World',
  email: 'lil92230beat@gmail.com',
} as const;

export type Video = {
  id: string;
  title: string;
  feat?: string;
  note: string;
};

export const LATEST = {
  youtubeId: '4DTz20aEej0',
  title: 'Dat Button / Way Back When',
  feat: undefined as string | undefined,
  year: 2026,
};

export const LATEST_VIDEO: Video = {
  id: LATEST.youtubeId,
  title: LATEST.title,
  feat: LATEST.feat,
  note: 'New music video',
};

export const VIDEOS: Video[] = [
  LATEST_VIDEO,
  {
    id: 'SdnPxFY46dc',
    title: "First Day Out / Bitch I'm Back",
    note: 'Music video',
  },
  {
    id: 'qLlmzliw1tQ',
    title: '22 Or The 30',
    feat: 'Libb',
    note: 'Music video',
  },
];

export const youtubeThumb = (
  id: string,
  quality: 'maxresdefault' | 'hqdefault' = 'maxresdefault',
) => `https://i.ytimg.com/vi/${id}/${quality}.jpg`;

/* Each record owns a colour. The chapter backgrounds in "The run" fade
   between them as you scroll. `ink` is the text colour on that surface. */
export type Chapter = {
  year: string;
  title: string;
  kind: string;
  blurb: string;
  tracks: string[];
  image: string;
  imageAlt: string;
  square: boolean;
  bg: string;
  ink: string;
};

export const CHAPTERS: Chapter[] = [
  {
    year: '2023',
    title: 'The arrival',
    kind: 'First singles',
    blurb:
      'Lil 9 breaks into the Toronto scene. The first singles drop and catch heat in the streets straight away.',
    tracks: ['Flu (feat. Libb)', 'Dark', 'Blitz', '22 Or The 30 (feat. Libb)'],
    image: lil9Duo,
    imageAlt: 'Lil 9 and a friend, shot on flash',
    square: false,
    bg: '#000000',
    ink: '#EEF0F2',
  },
  {
    year: '2024',
    title: 'Rookie Of The Year',
    kind: 'Debut album',
    blurb:
      'The debut album arrives: a defining moment that marks him as a rising star in the 6ix.',
    tracks: ['Rookie Of The Year (R.O.T.Y)', 'Slip Up (feat. Libb)'],
    image: coverRoty,
    imageAlt: 'Rookie Of The Year cover: a dunk in a red-and-white number 9 jersey',
    square: true,
    bg: '#C9281A',
    ink: '#EEF0F2',
  },
  {
    year: '2025',
    title: 'Free The Men',
    kind: 'EP',
    blurb:
      'His biggest year yet. The six-track EP pulls in 30 Bop Baby, Yung Skz, 22 Gremlin and Lil Threatski.',
    tracks: [
      'Shaking Up Your Block',
      "Goin' Touring (feat. 30 Bop Baby)",
      'Fill Up The Car (feat. Yung Skz)',
      '30 Round (feat. 22 Gremlin)',
      'In The Cut',
      'Free The Men (feat. 30 Bop Baby & Lil Threatski)',
    ],
    image: coverFreeTheMen,
    imageAlt: 'Free The Men cover in neon green',
    square: true,
    bg: '#7CFF3A',
    ink: '#000000',
  },
  {
    year: '2026',
    title: 'First Day Out',
    kind: 'Singles',
    blurb:
      "Back and hungrier than ever. First Day Out / Bitch I'm Back lands with an official video, then Dat Button / Way Back When.",
    tracks: ["First Day Out / Bitch I'm Back", LATEST.title],
    image: lil9Maybach,
    imageAlt: 'Lil 9 standing in front of a Maybach',
    square: false,
    bg: '#FF3C00',
    ink: '#000000',
  },
];

export const STORY = [
  "Lil 9 is a rapper out of Nonquon, Oshawa. What started as a passion turned into a way of life. For over five years he's been making music, turning raw emotion and real experience into a sound that's entirely his own.",
  'At the heart of everything he makes is loss. Lil 9 raps to keep the memory of his day one brothers alive: the friends he came up with, gone far too soon. Every record is a piece of them, a way to carry their names forward and turn grief into something that lasts.',
];

export const STATS = [
  { value: 1, suffix: 'M+', label: 'streams' },
  { value: 6890, suffix: '', label: 'monthly listeners on Spotify' },
  { value: 5, suffix: '+', label: 'years making music' },
];

export const MEMORIAL = [
  {
    number: '22',
    photo: memorialJojo,
    name: 'Joshua “JoJo” Connell-Wong',
    born: '22 Jul 1999',
    passed: '25 Jun 2022',
  },
  {
    number: '30',
    photo: memorialGremz,
    name: 'Jaheim “Gremz” Spence',
    born: '9 Mar 2001',
    passed: '25 Jun 2022',
  },
];
