import { blank, dot, paths } from './pixels.mjs'

/** Everything small, drawn in letters. Black, grey and white like the wolf; colour only where there is something to celebrate. */
const PAINT = {
  k: '#0a0d12', d: '#33333a', g: '#5d5d66', m: '#8e8e98', l: '#c6c6ce', w: '#f4f4f7',
  r: '#e5484d', a: '#ffb224', o: '#ff8b3e', y: '#ffe08a', n: '#46a758', p: '#ff8fa3', b: '#5b9dff', c: '#7de0c3', h: '#b08d57',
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
  camel1: ['....y.......', '...rrr......', '...rwr....hh', '..hrrrh..hkh', '.hhrrrhh.hhh', 'hhhhhhhhhhh.', 'hhhhhhhhhhh.', 'h.hhhhhhhh..', '..h.h..h.h..', '..h.h..h.h..', '.h..h.h...h.'],
  camel2: ['....y.......', '...bbb......', '...bwb....hh', '..hbbbh..hkh', '.hhbbbhh.hhh', 'hhhhhhhhhhh.', 'hhhhhhhhhhh.', 'h.hhhhhhhh..', '...hh...hh..', '...hh...hh..', '...h.h..h.h.'],
  bottle: ['..aaa..', '..aaa..', '...n...', '...n...', '..nnn..', '.nnnnn.', '.nnnnn.', '.yyyyy.', '.ywwwy.', '.yyyyy.', '.nnnnn.', '.nnnnn.', '.nnnnn.'],
  cork: ['yy', 'mm'],
  glass: ['w...w', 'yayay', '.yay.', '..w..', '..w..', '.www.'],
  bouquet: ['.pp.rr.yy.', 'prprarryay', '.pp.rr.yy.', '..n.n.n...', '...nnn....', '..wwwww...', '...www....', '...www....', '..rrrrr...'],
  tulip: ['r.r', 'rrr', 'rrr', '.n.', 'nn.', '.nn', '.n.'],
  dove1: ['ww.......', '.www..ww.', '..wwwwwwa', 'wwwwwww..', '..www....'],
  dove2: ['......ww.', 'w.wwwwwwa', '.wwwwww..', '..www....', '.ww......'],
  tie: ['.bbb.', '..b..', '..b..', '.bwb.', '.bbb.', 'bwbbb', 'bbbwb', '.bbb.', '..b..'],
  trophy: ['aaaaaaa', 'aayyyaa', 'a.yyy.a', 'aayyyaa', '..yyy..', '...a...', '..aaa..', '.ggggg.'],
  turkey1: ['..o.r.o......', '.oaoaoao.....', 'oaoaoaoao.ll.', 'aoagggaoalkl.', 'oagggggagglaa', '.agggggggggr.', '..ggggggg.r..', '...ggggg.....', '....a..a.....', '...aa..aa....'],
  turkey2: ['..o.r.o......', '.oaoaoao.....', 'oaoaoaoao.ll.', 'aoagggaoalkl.', 'oagggggagglaa', '.agggggggggr.', '..ggggggg.r..', '...ggggg.....', '...a....a....', '..a......a...'],
  pie: ['...w..w...', '..w..w....', '..oooooo..', '.oaoaoaoo.', 'mmmmmmmmmm', '.gggggggg.'],
  corn: ['..y..', '.yay.', '.aya.', 'nyayn', 'nayan', '.nnn.'],
  cart: ['l..........', '.l.r.bb.aa.', '.lrrrbbaaa.', '.lllllllll.', '..lmlmlmll.', '..lllllll..', '..l........', '..lllllll..', '..g....g...'],
  tag: ['..l..', '.www.', 'wrwww', 'wwrww', 'wwwrw', 'wwwww'],
  flame: ['..a..', '..a..', '.aoa.', 'aoyoa', '.oyo.'],
  zero: ['nnn', 'n.n', 'n.n', 'n.n', 'nnn'],
  one: ['.n.', 'nn.', '.n.', '.n.', 'nnn'],
  zeroLit: ['ccc', 'c.c', 'c.c', 'c.c', 'ccc'],
  whiteRabbit: ['w.w.....', '.www....', 'wrwwww..', '.wwwwww.', '..wwwwww', 'ww....ww'],
  flagTop: ['rrrrrrrrr', 'rrrrrrrrr', 'wwwwwwwww', 'wwwwwwwww', 'bbbbbbbbb', 'bbbbbbbbb'],
  flagWave: ['rrrr.....', 'rrrrrrrrr', 'wwwwrrrrr', 'wwwwwwwww', 'bbbbwwwww', 'bbbbbbbbb', '....bbbbb'],
  candle1: ['.a.', '.y.', 'www', 'wlw', 'www', 'www'],
  candle2: ['a..', '.y.', 'www', 'wlw', 'www', 'www'],
  hatRed: ['...y...', '...r...', '..rrr..', '..ryr..', '.rrrrr.', '.ryryr.', 'yyyyyyy'],
  hatGreen: ['...y...', '...n...', '..nnn..', '..nyn..', '.nnnnn.', '.nynyn.', 'yyyyyyy'],
  note: ['..yyy', '..y.y', '..y.y', 'yyyyy', 'yy.yy'],
  float: [
    '..........y.........y.....', '.........yry.......yby....', '..r...n...y....w....y..r..', '.rrr.nnn..m...www...m.rrr.', '.wyw.wyw..m..wkwkw..m.wyw.',
    '.rrr.nnn..m..wwrww..m.rrr.', 'aaaaaaaaaaaaaaaaaaaaaaaaaa', 'rryyrryyrryyrryyrryyrryyrr', 'yyrryyrryyrryyrryyrryyrryy', 'rryyrryyrryyrryyrryyrryyrr', 'aaaaaaaaaaaaaaaaaaaaaaaaaa', '...gdg....gdg....gdg......', '...ggg....ggg....ggg......',
  ],
  lanternA: ['...m...', '.ooooo.', 'oyaayao', 'oaywyao', 'oyaayao', '.ooooo.', '...r...'],
  lanternB: ['...m...', '.ccccc.', 'cwccwcc', 'ccwywcc', 'cwccwcc', '.ccccc.', '...b...'],
  lanternC: ['...m...', '.ppppp.', 'pypppyp', 'ppywypp', 'pypppyp', '.ppppp.', '...r...'],
  cloud: ['.....ggggg......', '..ggggmmmggg....', '.gmmmmmmmmmmggg.', 'gggggggggggggggg'],
  paw: ['.m.m.', 'm...m', '.mmm.', '.mmm.'],
}
export const sizeOf = art => [Math.max(...ART[art].map(one => one.length)), ART[art].length]

/** Puts a sprite on a canvas. */
export function stampSprite(canvas, art, left, top) {
  ART[art].forEach((letters, y) => [...letters].forEach((letter, x) => PAINT[letter] && dot(canvas, left + x, top + y, PAINT[letter])))
}

/** A sprite as SVG, with its upper left corner at 0, 0. */
const made = new Map()
export function sprite(art) {
  if (!made.has(art)) {
    const canvas = blank()
    stampSprite(canvas, art, 0, 0)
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
/** For words in the sky. */
export const SIGNS = {
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  E: LETTERS.E,
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: LETTERS.J,
  R: LETTERS.R,
  V: LETTERS.V,
}
/** Braille: which of the six dots stand out, numbered down the left side and then down the right. */
export const BRAILLE = { V: '1236', O: '135', R: '1235', T: '2345', E: '15', X: '1346', J: '245' }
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
