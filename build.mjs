/**
 * Draws assets/banner.svg: the wolf, two pups and a night landscape, as one SVG that moves by itself.
 * The wolf and the pups come from the night-wolf project, which has to stand next to this folder.
 *
 *   node build.mjs
 */
import { writeFileSync } from 'node:fs'
import { registerHooks } from 'node:module'

// night-wolf leaves out the extension in its imports, as bundlers allow; Node wants it.
registerHooks({
  resolve: (name, context, next) => next(context.parentURL?.includes('/night-wolf/') && /^\.\.?\//.test(name) && !name.endsWith('.ts') ? `${name}.ts` : name, context),
})
const { frameOf, playOf } = await import('../night-wolf/hooks/scenes.ts')
const { pupAt } = await import('../night-wolf/hooks/pups.ts')

const NAME = 'VORTEXJE'
const WIDTH = 280
const HEIGHT = 84
const SCALE = 3
const GROUND = 74
/** Where the wolf's own picture, and that of the pups, begin in this one. */
const WOLF = [180, 30]
const PACK = [80, 30]

// ---- Pixels -------------------------------------------------------------------------------------------------------

const blank = () => new Map()
const dot = (canvas, x, y, color) => {
  if (x >= 0 && y >= 0 && x < WIDTH && y < HEIGHT) canvas.set(y * WIDTH + x, color)
}
const row = (canvas, x, y, w, color) => {
  for (let i = 0; i < w; i++) dot(canvas, x + i, y, color)
}
const lay = (canvas, rects, [dx, dy]) => {
  for (const { x, y, w, h, color } of rects) for (let i = 0; i < h; i++) row(canvas, x + dx, y + dy + i, w, color)
  return canvas
}

/** One path for each colour, of rectangles as large as they come. */
function paths(canvas) {
  const left = new Map(canvas)
  const byColor = new Map()
  for (const start of [...canvas.keys()].sort((a, b) => a - b)) {
    const color = left.get(start)
    if (color === undefined) continue
    const [x, y] = [start % WIDTH, Math.floor(start / WIDTH)]
    let w = 1
    while (x + w < WIDTH && left.get(start + w) === color) w++
    const isSame = down => Array.from({ length: w }, (_, i) => left.get(start + down * WIDTH + i)).every(one => one === color)
    let h = 1
    while (isSame(h)) h++
    for (let down = 0; down < h; down++) for (let i = 0; i < w; i++) left.delete(start + down * WIDTH + i)
    byColor.set(color, `${byColor.get(color) ?? ''}M${x} ${y}h${w}v${h}h-${w}z`)
  }
  return [...byColor].map(([color, d]) => `<path fill="${color}" d="${d}"/>`).join('')
}

// ---- The landscape ------------------------------------------------------------------------------------------------

/** Always the same chance, so that every build gives the same sky. */
let seed = 11
const chance = () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

const SKY = ['#0d1117', '#10151d', '#141a23', '#19202a']
const STARS = ['#4b535e', '#79828e', '#c9d1d9']

function sky() {
  const canvas = blank()
  for (let y = 0; y < HEIGHT; y++) row(canvas, 0, y, WIDTH, SKY[Math.min(3, Math.floor(y / 19))])
  return canvas
}

function hills(canvas) {
  for (const [middle, top, slope] of [[34, 44, 0.62], [104, 47, 0.55], [176, 40, 0.6], [268, 46, 0.6]]) {
    for (let x = 0; x < WIDTH; x++) {
      const from = Math.round(top + Math.abs(x - middle) * slope + ((x * 7) % 5) * 0.4)
      for (let y = from; y < GROUND; y++) dot(canvas, x, y, '#1d2530')
      if (x >= middle && from < GROUND) dot(canvas, x, from, '#333d4a')
    }
  }
}

function pine(canvas, middle, tall, fill, rim) {
  for (let k = 0; k < tall; k++) {
    const half = Math.round(Math.floor(k * 0.17) + (k % 6) * 0.6)
    row(canvas, middle - half, GROUND - tall + k, 2 * half + 1, fill)
    dot(canvas, middle + half, GROUND - tall + k, rim)
  }
}

function forest(canvas) {
  for (const [x, tall] of [[6, 20], [21, 17], [34, 21], [49, 17], [64, 22], [79, 16], [94, 19], [108, 14], [120, 11]]) pine(canvas, x, tall, '#121820', '#34404d')
  for (const [x, tall] of [[0, 28], [14, 25], [28, 18], [41, 27], [57, 17], [72, 24], [87, 14], [101, 18]]) pine(canvas, x, tall, '#090c10', '#69727e')
}

function ground(canvas) {
  row(canvas, 0, GROUND, WIDTH, '#9a9aa4')
  for (let y = GROUND + 1; y < HEIGHT; y++) row(canvas, 0, y, WIDTH, y < 78 ? '#4b4b53' : '#33333a')
  for (const x of [18, 64, 111, 150]) for (let k = 0; k < 5; k++) dot(canvas, x + k, 76 + k, '#25252b')
}

const LETTERS = {
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
}
const NAME_AT = [14, 14]

function name(canvas) {
  for (const shade of [1, 0]) {
    ;[...NAME].forEach((letter, i) =>
      LETTERS[letter].forEach((line, y) =>
        [...line].forEach((bit, x) => {
          if (bit === '0') return
          const color = shade ? '#4b535e' : y < 4 ? '#f0f3f6' : '#c2c7cf'
          for (let k = 0; k < 3; k++) row(canvas, NAME_AT[0] + i * 18 + x * 3 + shade, NAME_AT[1] + y * 3 + k + shade, 3, color)
        }),
      ),
    )
  }
}

// ---- What happens, step by step -----------------------------------------------------------------------------------

/** A film is a list of `[picture, milliseconds]`. */
const filmOf = scene => playOf(scene).steps.map(frame => [`${scene}:${frame}`, playOf(scene).stepMs])
const lengthOf = film => film.reduce((sum, [, ms]) => sum + ms, 0)

// The howl comes early: whoever opens the page looks at it for a few seconds only.
const frames = (scene, list) => list.map(frame => [`${scene}:${frame}`, 130])
const hold = (frame, times) => Array(times).fill(frame)
const wag = [1, 2, 1, 0, 1, 2, 1]
const arrival = frames('rest', [...hold(0, 9), ...wag, ...hold(0, 4)])
const pause = frames('rest', [...hold(0, 14), 3, ...hold(0, 12), 3, 0, 3, ...hold(0, 6)])
const yawn = frames('rest', [...hold(0, 14), 4, 4, 5, ...hold(6, 6), 5, 4, ...hold(0, 16), ...wag, ...hold(0, 8)])
// He sits down for the falling star. The little star of the scene itself is left out: a larger one crosses this sky.
const wish = filmOf('wish').map(([key, ms]) => [/:[1-6]$/.test(key) ? 'wish:7' : key, ms])
const loud = [2, 3, 4, 5]
const howl = [0, 1, ...loud, ...loud, ...loud, 1, 0, 0, 1, ...loud, ...loud, ...loud, ...loud, 1, 0].map(frame => [`howl:${frame}`, 150])
const wolfFilm = [...arrival, ...howl, ...pause, ...wish, ...yawn]
const LOOP = lengthOf(wolfFilm)

const howlAt = lengthOf(arrival)
const howlEnd = howlAt + lengthOf(howl)
const wishAt = howlEnd + lengthOf(pause)

/** The pups follow him, each a little later than the other. */
function pupFilm(place) {
  const STEP = 200
  const late = 350 + place * 250
  return Array.from({ length: Math.ceil(LOOP / STEP) }, (_, i) => {
    const ms = i * STEP
    const own = i + place * 7
    const beat = own % 4 < 2
    const pose = ms >= howlAt + late && ms < howlEnd + place * 200 ? ['howl', (i + place) % 4 < 2]
      : ms >= wishAt + 500 && ms < wishAt + lengthOf(wish) ? ['look', beat]
      : own % 26 > 20 ? ['scratch', own % 2 === 0]
      : ['work', own % 26 < 9 && beat]
    return [`${pose[0]}:${pose[1]}`, Math.min(STEP, LOOP - ms)]
  })
}

const round = number => Math.round(number * 10_000) / 10_000

/** Shows a thing at the times in `spans`, and hides it for the rest of the loop. */
function shownAt(spans) {
  const times = []
  const values = []
  const set = (at, value) => {
    if (values.at(-1) === value) return
    if (times.at(-1) === at) values[values.length - 1] = value
    else {
      times.push(at)
      values.push(value)
    }
  }
  set(0, 'none')
  for (const [from, to] of spans) {
    set(round(from / LOOP), 'inline')
    if (to < LOOP) set(round(to / LOOP), 'none')
  }
  return `<animate attributeName="display" calcMode="discrete" dur="${LOOP}ms" repeatCount="indefinite" keyTimes="${times.join(';')}" values="${values.join(';')}"/>`
}

/** A film as SVG: what is the same in every picture once, and per picture only the rest. */
function played(id, film, draw, still) {
  const spans = new Map()
  let ms = 0
  for (const [key, lasts] of film) {
    const own = spans.get(key) ?? spans.set(key, []).get(key)
    if (own.at(-1)?.[1] === ms) own.at(-1)[1] = ms + lasts
    else own.push([ms, ms + lasts])
    ms += lasts
  }
  if (!spans.has(still)) spans.set(still, [])
  const pictures = new Map([...spans.keys()].map(key => [key, draw(key)]))
  const [first, ...others] = pictures.values()
  const same = new Map([...first].filter(([i, color]) => others.every(other => other.get(i) === color)))
  const name = key => `${id}-${key.replace(':', '-')}`
  const defs = [...pictures].map(([key, picture]) => `<g id="${name(key)}">${paths(new Map([...picture].filter(([i]) => !same.has(i))))}</g>`)
  return {
    defs: defs.join(''),
    same: paths(same),
    move: [...spans].filter(([, own]) => own.length > 0).map(([key, own]) => `<use href="#${name(key)}" display="none">${shownAt(own)}</use>`).join(''),
    still: `<use href="#${name(still)}"/>`,
  }
}

// ---- The sky at night ---------------------------------------------------------------------------------------------

const isNearName = (x, y) => x > NAME_AT[0] - 4 && x < NAME_AT[0] + NAME.length * 18 + 2 && y > NAME_AT[1] - 3 && y < NAME_AT[1] + 25

function stars(canvas) {
  const twinkling = []
  for (let i = 0; i < 85; i++) {
    const [x, y, kind] = [Math.floor(chance() * WIDTH), Math.floor(chance() * 46), Math.floor(chance() * 3)]
    if (isNearName(x, y)) continue
    if (i % 4 !== 0) dot(canvas, x, y, STARS[kind])
    else twinkling.push(twinkle(`<path fill="#c9d1d9" d="M${x} ${y}h1v1h-1z"/>`, '1;.25;1'))
  }
  // The large ones shine now and then.
  for (const [x, y] of [[170, 9], [120, 6], [6, 40], [266, 15], [216, 20]]) {
    dot(canvas, x, y, '#e6e9ee')
    twinkling.push(twinkle(`<path fill="#79828e" d="M${x - 1} ${y}h1v1h-1zM${x + 1} ${y}h1v1h-1zM${x} ${y - 1}h1v1h-1zM${x} ${y + 1}h1v1h-1z"/>`, '1;0;1'))
  }
  return twinkling.join('')
}

const twinkle = (shape, values) =>
  `<g>${shape}<animate attributeName="opacity" values="${values}" dur="${round(2.4 + chance() * 4)}s" begin="-${round(chance() * 6)}s" repeatCount="indefinite"/></g>`

/** Crosses the open sky between the name and the moon, a pixel step at a time. */
function fallingStar() {
  const STEPS = 16
  const from = wishAt + 900
  return Array.from({ length: STEPS }, (_, i) => {
    const canvas = blank()
    const [x, y] = [230 - i * 4, 2 + Math.round(i * 1.7)]
    const tail = Math.min(i + 2, STEPS - i + 1, 9)
    for (let k = tail * 2 - 1; k >= 0; k--) dot(canvas, x + k, y - Math.round(k * 0.43), k < 2 ? '#f4f4f7' : k < tail ? '#9aa2ad' : '#4b535e')
    return `<g display="none">${paths(canvas)}${shownAt([[from + i * 60, from + (i + 1) * 60]])}</g>`
  }).join('')
}

/** Somebody in the forest is looking on, and blinks. */
function eyes() {
  const pair = (x, y, from, to) => `<g display="none"><path fill="#e6e9ee" d="M${x} ${y}h1v1h-1zM${x + 3} ${y}h1v1h-1z"/>${shownAt([[from, from + 1500], [from + 1650, to]])}</g>`
  return pair(39, 67, howlAt + 900, howlEnd + 900) + pair(71, 69, wishAt + 3200, LOOP - 2500)
}

// ---- All together -------------------------------------------------------------------------------------------------

const back = sky()
const twinkling = stars(back)
const land = blank()
hills(land)
forest(land)
ground(land)
name(land)

const wolf = played('w', wolfFilm, key => {
  const [scene, frame] = key.split(':')
  return lay(blank(), frameOf(scene, Number(frame)), WOLF)
}, 'howl:3')
const pups = [1, 0].map(place => played(`p${place}`, pupFilm(place), key => {
  const [pose, isBeat] = key.split(':')
  return lay(blank(), pupAt(place, place, pose, isBeat === 'true').map(rect => ({ ...rect, x: rect.x - 8 })), PACK)
}, 'howl:false'))

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH * SCALE}" height="${HEIGHT * SCALE}" viewBox="0 0 ${WIDTH} ${HEIGHT}" shape-rendering="crispEdges" role="img" aria-label="${NAME}">` +
  // Whoever asks for less motion sees them all howl, but still.
  '<style>.still{display:none}@media (prefers-reduced-motion:reduce){.move{display:none}.still{display:inline}}</style>' +
  `<defs>${wolf.defs}${pups.map(pup => pup.defs).join('')}</defs>` +
  `${paths(back)}<g class="move">${twinkling}${fallingStar()}</g>${paths(land)}<g class="move">${eyes()}</g>` +
  `${wolf.same}${pups.map(pup => pup.same).join('')}` +
  `<g class="move">${wolf.move}${pups.map(pup => pup.move).join('')}</g><g class="still">${wolf.still}${pups.map(pup => pup.still).join('')}</g></svg>\n`

writeFileSync(new URL('assets/banner.svg', import.meta.url), svg)
console.log(`assets/banner.svg: ${Math.round(svg.length / 1024)} kB, a loop of ${LOOP / 1000} s; star at ${(wishAt + 900) / 1000} s, howl at ${howlAt / 1000} s`)
