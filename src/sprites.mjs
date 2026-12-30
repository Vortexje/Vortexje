import { blank, dot, paths } from './pixels.mjs'

/** Everything small, drawn in letters. Black, grey and white like the wolf; colour only where there is something to celebrate. */
const PAINT = {
  k: '#0a0d12', d: '#33333a', g: '#5d5d66', m: '#8e8e98', l: '#c6c6ce', w: '#f4f4f7',
  r: '#e5484d', a: '#ffb224', o: '#ff8b3e', y: '#ffe08a', n: '#46a758', p: '#ff8fa3', b: '#5b9dff', c: '#7de0c3',
}

const ART = {
  rabbitSit: ['.l.l...', '.l.l...', '.lll...', 'lwlkl..', '.llllm.', '.llllll', '.ll.lll'],
  rabbitHop: ['l.l.....', '.lll....', 'lwklll..', '.llllll.', '..llllll', 'll....ll'],
  owl: ['m...m', 'mmmmm', 'mwmwm', 'mmamm', 'gmmmg', '.gmg.'],
  owlShut: ['m...m', 'mmmmm', 'mdmdm', 'mmamm', 'gmmmg', '.gmg.'],
  owlAside: ['m...m', 'mmmmm', 'wmwmm', 'mammm', 'gmmmg', '.gmg.'],
  echo: ['.....l..', '....ll..', '..llll..', '...lll..', '..llll..', '.lllll..', '.lll.l..', 'llll.l..'],
  ufo: ['........lll........', '......llwwbll......', '.....lwwbbbbbl.....', '..mmmmmmmmmmmmmmm..', 'mllllllllllllllllm.', '.mgagggwgggaggwgm..', '...mmmmmmmmmmmm....'],
  ufoBlink: ['........lll........', '......llwwbll......', '.....lwwbbbbbl.....', '..mmmmmmmmmmmmmmm..', 'mllllllllllllllllm.', '.mgwgggagggwggagm..', '...mmmmmmmmmmmm....'],
  snowman: ['...ddd...', '...ddd...', '..ddddd..', '...lwl...', '..wkwkw..', '..wwaaa..', '..rrrrr..', '.lwwwrwl.', 'gwwkwwwwg', '.wwwwwww.', '.lwkwwwl.', '.wwwwwww.', '..lllll..'],
  fire1: ['....a....', '...a.....', '...aa.a..', '..aaoaa..', '..aoyoa..', '.aoyyyoa.', '.goyyyog.', 'dgggggggd', 'd.dgggd.d'],
  fire2: ['.....a...', '....a....', '..a.aa...', '..aaoa...', '..aoyaa..', '.aoyyyoa.', '.goyyyog.', 'dgggggggd', 'd.dgggd.d'],
  fire3: ['...a.....', '....a....', '...aa....', '..aaoa.a.', '.aaoyoa..', '.aoyyyoa.', '.goyyyog.', 'dgggggggd', 'd.dgggd.d'],
  mushroom: ['.lll.', 'lwlwl', 'lllll', '..m..', '..m..'],
  flower: ['.w.', 'waw', '.w.', '.n.', '.n.'],
  flower2: ['.p.', 'pap', '.p.', '.n.', '.n.'],
  grass: ['m...m', '.m.m.', '.mmm.'],
  heart: ['.pp.pp.', 'prrprrp', 'prrrrrp', '.prrrp.', '..prp..', '...p...'],
  heartSmall: ['r.r', 'rrr', '.r.'],
  egg: ['..w..', '.www.', 'pwpwp', 'wwwww', 'bwbwb', '.www.'],
  gift: ['..y.y..', '...y...', 'rrryrrr', 'rrryrrr', 'yyyyyyy', 'rrryrrr', 'rrryrrr'],
  gift2: ['..w.w..', '...w...', 'nnnwnnn', 'wwwwwww', 'nnnwnnn', 'nnnwnnn'],
  pumpkin: ['....n....', '..oonoo..', '.ooooooo.', 'ookoookoo', 'ooooooooo', 'okokokoko', '.ookokoo.', '..ooooo..'],
  pumpkinLit: ['....n....', '..oonoo..', '.ooooooo.', 'ooyoooyoo', 'ooooooooo', 'oyoyoyoyo', '.ooyoyoo.', '..ooooo..'],
  ghost: ['..www..', '.wwwww.', 'wwkwkww', 'wwwwwww', 'wwwkwww', 'wwwwwww', 'wwwwwww', 'w.ww.ww'],
  batUp: ['m.......m', 'mm.m.m.mm', '.mmmmmmm.', '...mmm...', '....m....'],
  batDown: ['...m.m...', '..mmmmm..', '.mmmmmmm.', 'mm.mmm.mm', 'm...m...m'],
  hedgehog: ['...m.m.m...', '..mgmgmgm..', '.mgmgmgmgm.', 'mgmgmgmgmll', 'gmgmgmglkll', '.gmgmgmllll', '..l..l..l..'],
  clover: ['.nn.nn.', '.nnnnn.', 'nnnnnnn', 'nn.n.nn', '...n...', '..nn...'],
  sleigh: [
    '..............................rr...',
    '.m...m......m...m......rr....rwwr..',
    '..m.m........m.m.......rrr...rrrr..',
    '..mll........mll......rrrrr.rrrrrm.',
    'rlllll......lllll.....m.rrrrrrrrrrm',
    '...lllllll....lllllll.yyyyrrrrrrrrm',
    '...lllllllyyyylllllllyyy..rrrrrrrr.',
    '...l.l..l.l...l.l..l.l...y..y...y..',
    '..l..l..l..l.l..l..l..l.yyyyyyyyyyy',
  ],
  moth1: ['w.w', 'wmw', '.m.'],
  moth2: ['...', '.m.', 'wmw'],
  leaf: ['.m', 'mm'],
  leaf2: ['o.', 'oo'],
  nut: ['ao', 'oo'],
  paw: ['.m.m.', 'm...m', '.mmm.', '.mmm.'],
}
export const sizeOf = art => [Math.max(...ART[art].map(one => one.length)), ART[art].length]

/** A sprite as SVG, with its upper left corner at 0, 0. */
const made = new Map()
export function sprite(art) {
  if (!made.has(art)) {
    const canvas = blank()
    ART[art].forEach((letters, y) => [...letters].forEach((letter, x) => PAINT[letter] && dot(canvas, x, y, PAINT[letter])))
    made.set(art, paths(canvas))
  }
  return made.get(art)
}

export const LETTERS = {
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
}
export const DIGITS = [
  ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
]
