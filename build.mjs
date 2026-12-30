/**
 * Draws the banners in assets/year: the wolf, two pups and a night landscape, as SVGs that move by themselves.
 * There are two stories, a night with the legend and a night with visitors, for every season, and one for each holiday.
 * The wolf and the pups come from the night-wolf project, which has to stand next to this folder.
 *
 *   node build.mjs && node today.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { blank, dot, HEIGHT, lay, line, paths, row, WIDTH } from './src/pixels.mjs'
import { BRAILLE, DIGITS, LETTERS, SIGNS, sizeOf, sprite, stampSprite } from './src/sprites.mjs'

// night-wolf leaves out the extension in its imports, as bundlers allow; Node wants it.
registerHooks({
  resolve: (name, context, next) => next(context.parentURL?.includes('/night-wolf/') && /^\.\.?\//.test(name) && !name.endsWith('.ts') ? `${name}.ts` : name, context),
})
const { frameOf, playOf } = await import('../night-wolf/hooks/scenes.ts')
const { pupAt } = await import('../night-wolf/hooks/pups.ts')
const { drawWolf, muzzleOf } = await import('../night-wolf/hooks/wolf.ts')
const { howl: howlRings } = await import('../night-wolf/hooks/props.ts')
const { blank: wolfBlank, mirrored, toRects } = await import('../night-wolf/hooks/pixels.ts')
const { weatherOn } = await import('../night-wolf/hooks/holidays.ts')

const NAME = 'VORTEXJE'
const NAME_AT = [14, 14]
const SCALE = 3
const GROUND = 74
/** Where the wolf's own picture, and that of the pups, begin in this one; and the middle of the moon. */
const WOLF = [180, 30]
const PACK = [80, 30]
const MOON = [240, 51]

/** The legend: a wolf of stars. It is always in the sky, but only now and then somebody joins the dots. */
const LEGEND_AT = [164, 2]
const LEGEND = [[52, 1], [43, 6], [35, 3], [33, 11], [25, 18], [20, 27], [6, 31], [19, 32], [36, 31], [43, 32], [42, 20], [46, 11], [53, 6]].map(([x, y]) => [x + LEGEND_AT[0], y + LEGEND_AT[1]])
const LEGEND_LINES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 1]]

/** What the weather does on the days that night-wolf does not know; `bare` is neither snow nor flowers. */
const WEATHER = {
  newyearseve: 'newyear', braille: 'winter', epiphany: 'winter', bluemonday: 'bare', goodfriday: 'bare', ascension: '', mothersday: '', pentecost: '',
  remembrance: 'bare', liberation: '', carnival: 'winter', sintmaarten: 'autumn',
  fathersday: 'summer', thanksgiving: 'autumn', blackfriday: 'autumn', cybermonday: 'bare',
}

/**
 * Once in a long while the night is another one than all others. Nobody is told.
 * The colours of the moon and of the wolf, and what they turn into.
 */
const RARE = {
  redmoon: { '#a4a4ad': '#5e1d22', '#d3d3d9': '#a5333a', '#ececf0': '#c8474c', '#cbcbd2': '#97303a', '#ffffff': '#ffc08a' },
  whitewolf: {
    '#a4a4ad': '#4d5a73', '#d3d3d9': '#64738f', '#ececf0': '#7685a1', '#cbcbd2': '#687793',
    '#0c0c0f': '#f4f4f7', '#2a2a30': '#b9c2d0', '#5d5d66': '#d5dbe5', '#8e8e98': '#ffffff', '#c6c6ce': '#3f4c63', '#ffffff': '#3b9dff',
  },
}

const round = number => Math.round(number * 10_000) / 10_000
const hold = (frame, times) => Array(times).fill(frame)
const lengthOf = film => film.reduce((sum, [, ms]) => sum + ms, 0)

// ---- What the wolf can do; a film is a list of `[picture, milliseconds]` ------------------------------------------

const film = (scene, frames, ms) => frames.map(frame => [`${scene}:${frame}`, ms])
const whole = scene => film(scene, playOf(scene).steps, playOf(scene).stepMs)
const LOUD = [2, 3, 4, 5]
const WAG = [1, 2, 1, 0, 1, 2, 1]
const ACTS = {
  arrive: film('rest', [...hold(0, 7), ...WAG, 0], 130),
  howl: film('howl', [0, 1, ...LOUD, ...LOUD, ...LOUD, 1, 0, 0, 1, ...LOUD, ...LOUD, ...LOUD, ...LOUD, 1, 0], 150),
  breathe: film('rest', [...hold(0, 8), 3, 0, 0, 0], 130),
  wag: film('rest', [...hold(0, 6), ...WAG, ...hold(0, 6)], 130),
  // The little star of this scene is left out: larger things happen in this sky.
  // Head down and eyes shut, for the two minutes of silence.
  silence: film('wish', [...hold(8, 60), 7, 7, ...hold(8, 60), ...hold(7, 18), ...hold(8, 30)], 130),
  look: film('wish', [...hold(7, 26), 8, ...hold(7, 26), 8, 7, 8, ...hold(7, 10)], 130),
  glance: film('wish', [...hold(7, 18), 8, ...hold(7, 5)], 130),
  stare: film('wish', [...hold(7, 12), 8, ...hold(7, 9)], 130),
  bark: film('bark', [0, 1, 1, 0, 2, 0, 1, 1, 0, 2, 0, 1, 1, 0, 1, 1, 0], 130),
  watch: film('rest', [...hold(0, 14), 3, ...hold(0, 18), 3, 0, 3, ...hold(0, 12)], 130),
  chase: whole('chase'),
  stretch: whole('stretch'),
  sleep: whole('sleep'),
  pet: whole('pet'),
  wink: whole('wink'),
  yawn: film('rest', [...hold(0, 6), 4, 4, 5, ...hold(6, 6), 5, 4, ...hold(0, 9)], 130),
}
const STORIES = {
  legend: ['arrive', 'howl', 'breathe', 'look', 'wag', 'watch', 'chase', 'wink', 'yawn'],
  visitors: ['arrive', 'howl', 'breathe', 'glance', 'stare', 'bark', 'glance', 'wag', 'look', 'stretch', 'wink', 'breathe'],
  // For a day that has something of its own in the sky; a quiet one; and one that is hard to get up for.
  plain: ['arrive', 'howl', 'breathe', 'look', 'wag', 'watch', 'chase', 'wink', 'yawn'],
  quiet: ['arrive', 'howl', 'breathe', 'look', 'breathe', 'yawn'],
  silent: ['silence'],
  blue: ['sleep', 'arrive', 'howl', 'breathe', 'pet', 'wag', 'wink', 'yawn', 'sleep'],
  fireworks: ['arrive', 'howl', 'glance', 'wag', 'look', 'howl', 'chase', 'wink', 'watch'],
}

function drawnWolf(key, season) {
  const [scene, frame] = key.split(':')
  if (scene !== 'bark') return lay(blank(), frameOf(scene, Number(frame), '', season), WOLF)
  // Turned towards the visitors, and not amused. The place behind him comes from a scene in which he looks that way.
  const beat = Number(frame)
  const pose = { dy: beat === 1 ? -1 : 0, head: { angle: beat === 2 ? -8 : -26 - beat * 4, dx: -1, dy: 2 }, ears: 'back', isMouthOpen: beat < 2, tail: 26 + beat * 6 }
  const own = wolfBlank()
  drawWolf(pose).forEach((color, i) => (own[i] = color))
  if (beat === 1) {
    const { x, y } = muzzleOf(pose)
    howlRings(own, x, y, 0)
  }
  const canvas = nightOf(season)
  return lay(canvas, toRects(mirrored(own, AROUND)), WOLF)
}
const AROUND = 104
const nights = new Map()
/** The moon and the rock without him: every pixel that he leaves free in one pose or another. */
function nightOf(season) {
  if (!nights.has(season)) {
    const canvas = blank()
    // While he comes up from behind the rock there is nobody in front of the moon.
    const him = new Set(['#0a0a0c', ...drawWolf({}).filter(Boolean)])
    for (const key of ['wish:7', 'rest:0', 'stretch:3', 'sleep:0']) {
      const [scene, frame] = key.split(':')
      for (const [i, color] of lay(blank(), frameOf(scene, Number(frame), '', season), WOLF)) if (!canvas.has(i) && !him.has(color)) canvas.set(i, color)
    }
    nights.set(season, canvas)
  }
  return new Map(nights.get(season))
}

// ---- The landscape ------------------------------------------------------------------------------------------------

const SKY = ['#0d1117', '#10151d', '#141a23', '#19202a']
const HILLS = [[34, 44, 0.62], [104, 47, 0.55], [176, 40, 0.6], [268, 46, 0.6]]
const PINES_FAR = [[6, 20], [21, 17], [34, 21], [49, 17], [64, 22], [79, 16], [94, 19], [108, 14], [120, 11]]
const PINES = [[0, 28], [14, 25], [28, 18], [41, 27], [57, 17], [72, 24], [87, 14], [101, 18]]

function land(weather) {
  const canvas = blank()
  const hasSnow = weather === 'winter' || weather === 'newyear'
  for (const [middle, top, slope] of HILLS) {
    for (let x = 0; x < WIDTH; x++) {
      const from = Math.round(top + Math.abs(x - middle) * slope + ((x * 7) % 5) * 0.4)
      for (let y = from; y < GROUND; y++) dot(canvas, x, y, '#1d2530')
      if (x >= middle && from < GROUND) dot(canvas, x, from, '#333d4a')
      // Snow lies on the tops, further down in some places than in others.
      const cap = hasSnow ? 7 - Math.abs(x - middle) * 0.45 + ((x * 5) % 4) : 0
      for (let k = 0; k < cap && from + k < GROUND; k++) dot(canvas, x, from + k, x >= middle ? '#aab2bd' : '#6b7480')
    }
  }
  const pine = ([middle, tall], fill, rim, snow) => {
    for (let k = 0; k < tall; k++) {
      const half = Math.round(Math.floor(k * 0.17) + (k % 6) * 0.6)
      const y = GROUND - tall + k
      row(canvas, middle - half, y, 2 * half + 1, fill)
      dot(canvas, middle + half, y, rim)
      if (hasSnow && (k % 6 > 3 || k < 2)) row(canvas, middle + (k < 2 ? 0 : 1), y, Math.max(1, half - (k % 6 === 4 ? 0 : 1)), snow)
    }
  }
  for (const tree of PINES_FAR) pine(tree, '#121820', '#34404d', '#4b5663')
  for (const tree of PINES) pine(tree, '#090c10', '#69727e', '#c9d1d9')
  row(canvas, 0, GROUND, WIDTH, hasSnow ? '#f4f4f7' : '#9a9aa4')
  for (let y = GROUND + 1; y < HEIGHT; y++) row(canvas, 0, y, WIDTH, y < 78 ? '#4b4b53' : '#33333a')
  if (hasSnow) for (let x = 0; x < WIDTH; x++) for (let k = 0; k < 2 + Math.round(1.3 + Math.sin(x * 0.21) + Math.sin(x * 0.083) * 1.2); k++) dot(canvas, x, GROUND + 1 + k, k > 1 ? '#b4b4bd' : '#e4e4ea')
  for (const x of [18, 64, 111, 150]) for (let k = 0; k < 4; k++) dot(canvas, x + k, 79 + k, '#25252b')
  return canvas
}

function nameOn(canvas, letters = [...NAME].map((_, i) => i), isLit = false) {
  for (const shade of isLit ? [0] : [1, 0]) {
    for (const i of letters) {
      LETTERS[NAME[i]].forEach((bits, y) => [...bits].forEach((bit, x) => {
        if (bit === '0') return
        const color = isLit ? '#ffffff' : shade ? '#4b535e' : y < 4 ? '#e3e7ec' : '#aeb5bf'
        for (let k = 0; k < 3; k++) row(canvas, NAME_AT[0] + i * 18 + x * 3 + shade, NAME_AT[1] + y * 3 + k + shade, 3, color)
      }))
    }
  }
  return canvas
}
const isNearName = (x, y) => x > NAME_AT[0] - 4 && x < NAME_AT[0] + NAME.length * 18 + 2 && y > NAME_AT[1] - 3 && y < NAME_AT[1] + 25
const isNearLegend = (x, y) => x > LEGEND_AT[0] && x < LEGEND_AT[0] + 60 && y < 38

// ---- One banner ---------------------------------------------------------------------------------------------------

function banner(season, story, rare) {
  const isSilent = story === 'silent'
  const weather = WEATHER[season] ?? weatherOn(season)
  /** By this name night-wolf knows what to do with the rock. */
  const dress = season in WEATHER ? weather.replace('bare', '') : season
  const isNewYear = season === 'newyear' || season === 'newyearseve'
  const acts = STORIES[story]
  const wolfFilm = acts.flatMap(act => ACTS[act])
  const LOOP = lengthOf(wolfFilm)
  /** When an act begins, and when it ends; the `nth` time it is on. */
  const when = (act, nth = 0) => {
    let ms = 0
    for (const one of acts) {
      if (one === act && nth-- === 0) return [ms, ms + lengthOf(ACTS[one])]
      ms += lengthOf(ACTS[one])
    }
    return undefined
  }
  /** Always the same chance, so that every build gives the same sky. */
  let seed = 11
  const chance = (from = 0, to = 1) => {
    seed = (seed * 16807) % 2147483647
    return from + (seed / 2147483647) * (to - from)
  }

  // -- Ways to move --

  const defs = new Map()
  /** A drawing from the defs, put there the first time. */
  const use = (name, draw, more = '') => {
    if (!defs.has(name)) defs.set(name, draw())
    return `<use href="#${name}"${more}/>`
  }
  const thing = art => use(`s-${art}`, () => sprite(art))
  const at = (x, y, what) => `<g transform="translate(${x} ${y})">${what}</g>`
  /** Standing with its feet on a row, in the middle of `x`. */
  const stand = (art, x, feet = GROUND) => at(x - Math.floor(sizeOf(art)[0] / 2), feet - sizeOf(art)[1], thing(art))

  function shownAt(spans) {
    const times = []
    const values = []
    const set = (ms, value) => {
      if (values.at(-1) === value) return
      if (times.at(-1) === ms) values[values.length - 1] = value
      else {
        times.push(ms)
        values.push(value)
      }
    }
    set(0, 'none')
    for (const [from, to] of spans) {
      set(round(Math.max(0, from) / LOOP), 'inline')
      if (to < LOOP) set(round(to / LOOP), 'none')
    }
    return `<animate attributeName="display" calcMode="discrete" dur="${LOOP}ms" repeatCount="indefinite" keyTimes="${times.join(';')}" values="${values.join(';')}"/>`
  }
  const during = (spans, what) => `<g display="none">${what}${shownAt(spans)}</g>`
  /** A browser drops a whole movement when its times are out of order, and does not say so. */
  const inOrder = list => {
    if (list.some(([ms], i) => ms > LOOP || (i > 0 && ms < list[i - 1][0]))) throw new Error(`${season} ${story}: times out of order: ${list.map(([ms]) => Math.round(ms))}`)
    return list
  }
  /** Along `[ms, x, y]`, once in every loop. */
  const along = (points, what) => {
    const list = [...points]
    if (list[0][0] > 0) list.unshift([0, list[0][1], list[0][2]])
    if (list.at(-1)[0] < LOOP) list.push([LOOP, list.at(-1)[1], list.at(-1)[2]])
    inOrder(list)
    return `<g>${what}<animateTransform attributeName="transform" type="translate" dur="${LOOP}ms" repeatCount="indefinite" keyTimes="${list.map(([ms]) => round(ms / LOOP)).join(';')}" values="${list.map(([, x, y]) => `${x} ${y}`).join(';')}"/></g>`
  }
  const travel = (points, what) => during([[points[0][0], points.at(-1)[0]]], along(points, what))
  /** On and on, at a pace of its own and somewhere halfway already. */
  const drift = (seconds, points, what) =>
    `<g>${what}<animateTransform attributeName="transform" type="translate" dur="${round(seconds)}s" begin="-${round(chance(0, seconds))}s" repeatCount="indefinite" values="${points.map(([x, y]) => `${round(x)} ${round(y)}`).join(';')}"/></g>`
  const glow = (seconds, values, what) => `<g>${what}<animate attributeName="opacity" dur="${round(seconds)}s" begin="-${round(chance(0, seconds))}s" repeatCount="indefinite" values="${values}"/></g>`
  const fade = (points, what) => {
    const list = inOrder([[0, 0], ...points, [LOOP, 0]])
    return `<g opacity="0">${what}<animate attributeName="opacity" dur="${LOOP}ms" repeatCount="indefinite" keyTimes="${list.map(([ms]) => round(ms / LOOP)).join(';')}" values="${list.map(([, value]) => value).join(';')}"/></g>`
  }
  /** Pictures in turn, each as long as the others. */
  const flip = (ms, whats) =>
    whats.map((what, i) => `<g display="${i ? 'none' : 'inline'}">${what}<animate attributeName="display" calcMode="discrete" dur="${ms * whats.length}ms" repeatCount="indefinite" values="${whats.map((_, k) => (k === i ? 'inline' : 'none')).join(';')}"/></g>`).join('')
  const pixels = (color, list) => `<path fill="${color}" d="${list.map(([x, y, w = 1, h = 1]) => `M${x} ${y}h${w}v${h}h-${w}z`).join('')}"/>`

  /** A film as SVG: what is the same in every picture once, and per picture only the rest. */
  function played(id, list, draw, still) {
    const spans = new Map()
    let ms = 0
    for (const [key, lasts] of list) {
      const own = spans.get(key) ?? spans.set(key, []).get(key)
      if (own.at(-1)?.[1] === ms) own.at(-1)[1] = ms + lasts
      else own.push([ms, ms + lasts])
      ms += lasts
    }
    if (!spans.has(still)) spans.set(still, [])
    const pictures = new Map([...spans.keys()].map(key => [key, draw(key)]))
    const [first, ...others] = pictures.values()
    const same = new Map([...first].filter(([i, color]) => others.every(other => other.get(i) === color)))
    const picture = key => use(`${id}-${key.replaceAll(':', '-')}`, () => paths(new Map([...pictures.get(key)].filter(([i]) => !same.has(i)))))
    return { same: paths(same), move: [...spans].filter(([, own]) => own.length > 0).map(([key, own]) => during(own, picture(key))).join(''), still: picture(still) }
  }

  const back = blank()
  for (let y = 0; y < HEIGHT; y++) row(back, 0, y, WIDTH, SKY[Math.min(3, Math.floor(y / 19))])
  const sky = []
  const middle = []
  const front = []
  const still = []

  // -- Stars --

  for (let i = 0; i < 90; i++) {
    const [x, y, kind] = [Math.floor(chance(0, WIDTH)), Math.floor(chance(0, 46)), Math.floor(chance(0, 3))]
    if (isNearName(x, y) || isNearLegend(x, y)) continue
    if (i % 4 !== 0) dot(back, x, y, ['#4b535e', '#79828e', '#c9d1d9'][kind])
    else sky.push(glow(chance(2.4, 6.4), '1;.25;1', pixels('#c9d1d9', [[x, y]])))
  }
  for (const [x, y] of [[120, 6], [6, 40], [266, 15], [232, 9]]) {
    dot(back, x, y, '#e6e9ee')
    sky.push(glow(chance(2.4, 6.4), '1;0;1', pixels('#79828e', [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]])))
  }
  const hasLegend = story === 'legend' || story === 'visitors'
  if (hasLegend) LEGEND.forEach(([x, y], i) => dot(back, x, y, i % 3 ? '#79828e' : '#aeb5bf'))

  // -- The howl: the moon shines brighter, the name lights up, and from the mountains comes an answer --

  const howls = [when('howl'), when('howl', 1)].filter(Boolean)
  for (const [from] of howls) {
    for (const [i, r] of [24, 28, 33].entries()) {
      const ring = Array.from({ length: 90 }, (_, k) => (k * Math.PI) / 45).filter((_, k) => k % (i + 2) === 0).map(turn => [Math.round(MOON[0] + Math.cos(turn) * r), Math.round(MOON[1] + Math.sin(turn) * r)]).filter(([, y]) => y < GROUND)
      const beats = [450, 3000].flatMap(start => [[from + start + i * 160, 0], [from + start + i * 160 + 200, 1 - i * 0.25], [from + start + i * 160 + 1500, 0]])
      sky.push(fade(beats, pixels('#8e98a5', ring)))
    }
    ;[...NAME].forEach((_, i) => {
      const lit = [600, 3150].map(start => from + start + (NAME.length - i) * 70)
      middle.push(during(lit.map(ms => [ms, ms + 260]), use(`n-${i}`, () => paths(nameOn(blank(), [i], true)))))
    })
    for (const [i, [x, y]] of [[176, 40], [104, 47], [34, 44]].slice(season === 'goodfriday' ? 1 : 0).entries()) middle.push(fade([[from + 1500 + i * 500, 0], [from + 1900 + i * 500, 1], [from + 6200, 1], [from + 6900, 0]], stand('echo', x, y + 1)))
    middle.push(during([[from + 900, from + 2400], [from + 2550, from + 6000]], pixels('#e6e9ee', [[39, 67], [42, 67]])))
  }
  if (!isSilent) middle.push(during([[LOOP - 6500, LOOP - 4800], [LOOP - 4650, LOOP - 2500]], pixels('#e6e9ee', [[70, 69], [73, 69]])))

  // -- The owl in the highest pine --

  if (!isSilent) middle.push(at(70, 45, [
    during([[0, LOOP * 0.2], [LOOP * 0.2 + 180, LOOP * 0.38], [LOOP * 0.52, LOOP * 0.7], [LOOP * 0.7 + 180, LOOP]], thing('owl')),
    during([[LOOP * 0.2, LOOP * 0.2 + 180], [LOOP * 0.7, LOOP * 0.7 + 180]], thing('owlShut')),
    during([[LOOP * 0.38, LOOP * 0.52]], thing('owlAside')),
  ].join('')))

  // -- What the pups do; each a little later than the other --

  const pupLift = []
  const pupPose = (place, ms) => {
    if (isSilent) return ['work', false]
    const own = Math.floor(ms / 200) + place * 7
    const beat = own % 4 < 2
    const isIn = (act, nth, late = 0, more = 0) => {
      const span = when(act, nth)
      return span !== undefined && ms >= span[0] + late && ms < span[1] + more
    }
    if (isIn('howl', 0, 350 + place * 250, place * 200) || isIn('howl', 1, 350 + place * 250, place * 200)) return ['howl', own % 4 < 2]
    if (story === 'visitors' && place === 0) {
      const [from] = when('glance')
      const [, end] = when('bark')
      if (ms >= from + 1900 && ms < end - 200) return ['scratch', own % 2 === 0]
      if (ms >= end + 200 && ms < end + 1500) return ['hop', true]
    }
    if (isIn('wink', 0)) return ['hop', own % 2 === 0]
    if (isIn('look', 0, 500) || isIn('watch', 0) || isIn('glance', 0, 400) || isIn('stare', 0) || isIn('bark', 0)) return ['look', beat]
    return own % 26 > 20 ? ['scratch', own % 2 === 0] : ['work', own % 26 < 9 && beat]
  }
  const pupFilm = place => Array.from({ length: Math.ceil(LOOP / 200) }, (_, i) => [pupPose(place, i * 200).join(':'), Math.min(200, LOOP - i * 200)])

  // -- The legend: somebody joins the dots --

  const drawLegend = share => {
    const canvas = blank()
    LEGEND_LINES.slice(0, share).forEach(([a, b]) => line(canvas, LEGEND[a], LEGEND[b], i => (i % 2 ? undefined : '#8fa3bd')))
    LEGEND.forEach(([x, y]) => {
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(canvas, x + ox, y + oy, '#5f7088')
    })
    LEGEND.forEach(([x, y]) => dot(canvas, x, y, '#ffffff'))
    return paths(canvas)
  }
  if (story === 'legend') {
    const [from, to] = when('look')
    LEGEND_LINES.forEach(([a, b], i) => {
      const canvas = blank()
      line(canvas, LEGEND[a], LEGEND[b], k => (k % 2 ? undefined : '#8fa3bd'))
      sky.push(fade([[from + 400 + i * 200, 0], [from + 520 + i * 200, 1], [to + 1200, 1], [to + 2600, 0]], paths(canvas)))
    })
    sky.push(fade([[from + 100, 0], [from + 700, 1], [to + 1400, 1], [to + 2800, 0]], use('legend-stars', () => drawLegend(0))))
    // Complete: it shines for a moment, and has an eye.
    sky.push(fade([[from + 3200, 0], [from + 3500, 1], [from + 4300, 0], [from + 4700, 0.8], [from + 5500, 0]], pixels('#ffffff', LEGEND.flatMap(([x, y]) => [[x - 1, y - 1, 3, 3], [x - 2, y, 5, 1], [x, y - 2, 1, 5]]))))
    const [ex, ey] = [LEGEND_AT[0] + 40, LEGEND_AT[1] + 8]
    sky.push(during([[from + 3400, from + 5600], [from + 5760, to + 1400]], pixels('#ffe08a', [[ex, ey, 2, 1]])))
  }
  if (hasLegend) still.push(drawLegend(LEGEND_LINES.length))

  // -- The rabbit crosses in front of everybody, and stops to look --

  const runRabbit = (from, feet, carried) => {
    const sit = thing('rabbitSit')
    const hopping = flip(130, [thing('rabbitHop'), at(0, -2, thing('rabbitHop'))])
    const rest1 = from + 1900
    const rest2 = rest1 + 1300
    const end = rest2 + 2600
    const top = feet - 7
    const load = carried ? at(-4, 1, thing(carried)) : ''
    front.push(travel([[from, -10, top], [rest1, 112, top], [rest2, 112, top], [end, 284, top]], during([[from, rest1], [rest2, end]], hopping) + during([[rest1, rest2]], sit) + load))
  }
  if (when('watch') && !['thanksgiving', 'blackfriday', 'cybermonday', 'epiphany', 'carnival', 'sintmaarten'].includes(season)) runRabbit(when('watch')[0], 82, season === 'easter' ? 'egg' : undefined)
  if (season === 'animals') {
    runRabbit(800, 82)
    front.push(drift(26, [[-14, 76], [290, 76]], thing('hedgehog')))
  }

  // -- The visitors: they take a fancy to the smallest one, until the wolf has his say --

  if (story === 'visitors') {
    const [from] = when('glance')
    const [, end] = when('bark')
    const [x, y] = [150, 9]
    const lights = flip(170, [thing('ufo'), thing('ufoBlink')])
    front.push(travel([[from - 300, 290, 2], [from + 700, 176, 14], [from + 1200, x, y], [from + 1800, x, y + 1], [from + 2400, x, y - 1], [end - 1300, x, y], [end - 1100, x + 2, y], [end - 1000, x - 2, y + 1], [end - 900, x + 2, y], [end - 800, x - 1, y + 1], [end - 700, x + 2, y], [end - 200, x, y], [end + 250, 60, 4], [end + 700, -24, -9]], lights))
    const beam = Array.from({ length: GROUND - y - 7 }, (_, k) => [x + 6 - Math.floor(k / 9), y + 7 + k, 7 + 2 * Math.floor(k / 9), 1])
    front.push(during([[from + 1400, end - 250]], glow(0.24, '.34;.2;.34', pixels('#d7f5ff', beam))))
    // Up he goes; and down again, in a hurry.
    pupLift.push([from + 1900, 0], [from + 3300, -16], [from + 4200, -12], [end - 1300, -19], [end - 260, -15], [end - 40, 0], [end + 60, -3], [end + 180, 0])
    // Later on it rains stars.
    const [rain] = when('look')
    for (let i = 0; i < 9; i++) {
      const [start, sx, sy] = [rain + 500 + i * 560 + chance(0, 200), chance(175, 285), chance(-6, 8)]
      const trail = use('meteor', () => {
        const canvas = blank()
        for (let k = 13; k >= 0; k--) dot(canvas, k, 13 - Math.round(k * 0.45), k < 2 ? '#ffffff' : k < 6 ? '#aeb5bf' : '#4b535e')
        return paths(canvas)
      })
      sky.push(travel([[start, round(sx), round(sy - 13)], [start + 620, round(sx - 62), round(sy + 15)]], trail))
    }
  }

  // -- Fireworks --

  const burst = (key, wide, age) => use(`b-${key}-${age}`, () => {
    // Drawn in the middle of the canvas, and moved into place where it is used.
    const canvas = blank()
    const arms = wide > 12 ? 20 : 14
    const far = wide * (1 - (1 - age / 9) ** 2.4)
    for (let i = 0; i < arms; i++) {
      const turn = (i * 2 * Math.PI) / arms
      const own = far * (i % 2 ? 0.68 : 1)
      const put = (r, color) => dot(canvas, Math.round(140 + Math.cos(turn) * r), Math.round(42 + Math.sin(turn) * r + age * age * 0.05), color)
      if (age > 7 && (i + age) % 2) continue
      if (age < 7) put(own * 0.55, 'currentColor')
      if (age < 8) put(own * 0.8, 'currentColor')
      put(own, age < 6 ? '#ffffff' : 'currentColor')
    }
    if (age < 2) for (const [ox, oy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) dot(canvas, 140 + ox, 42 + oy, '#ffffff')
    return paths(canvas)
  })
  const fire = (ms, x, y, wide, color) => {
    sky.push(travel([[ms - 520, x, 60], [ms, x, y]], pixels('#ffe08a', [[0, 0, 1, 2]]) + pixels('#8e8e98', [[0, 3], [0, 6]])))
    sky.push(`<g transform="translate(${x - 140} ${y - 42})" color="${color}">${Array.from({ length: 10 }, (_, age) => during([[ms + age * 95, ms + (age + 1) * 95]], burst(wide, wide, age))).join('')}</g>`)
  }
  if (story === 'fireworks') {
    const COLORS = season === 'independence' ? ['#ff5d62', '#f4f4f7', '#5b9dff'] : ['#ffb224', '#ff6b81', '#5b9dff', '#7de0c3', '#c9a2ff']
    const PLACES = [[172, 14], [206, 20], [262, 13], [186, 28], [228, 10], [164, 30], [270, 24], [212, 8], [60, 7], [118, 8]]
    const YEAR = isNewYear ? [6200, 14500] : undefined
    let nth = 0
    for (let ms = 700; ms < LOOP - 1100; ms += 260 + Math.round(chance(0, 260))) {
      const [x, y] = PLACES[Math.floor(chance(0, PLACES.length))]
      // The year has the open sky to itself for a while.
      const isTaken = YEAR && ms > YEAR[0] - 900 && ms < YEAR[1] && x > 150 && x < 240
      if (!isTaken) fire(ms, x, y, 8 + 3 * Math.floor(chance(0, 4)), COLORS[nth++ % COLORS.length])
    }
    if (YEAR) {
      const [from, to] = YEAR
      for (const [i, x] of [167, 180, 193, 206].entries()) {
        fire(from + i * 220, x + 5, 15, 11, '#ffb224')
        // today.mjs puts the right year in place of these four digits.
        const digit = `<use href="#d${'2027'[i]}" data-year="${i}"/>`
        sky.push(at(x, 7, fade([[from + i * 220 + 150, 0], [from + i * 220 + 350, 1], [to, 1], [to + 900, 0]], digit)))
        still.push(at(x, 7, digit))
      }
      DIGITS.forEach((bits, digit) => defs.set(`d${digit}`, pixels('#ffe08a', bits.flatMap((one, y) => [...one].flatMap((bit, x) => (bit === '1' ? [[x * 2, y * 2, 2, 2]] : []))))))
      const sparks = Array.from({ length: 22 }, () => [Math.floor(chance(164, 220)), Math.floor(chance(4, 25))])
      sky.push(during([[from + 1200, to]], flip(140, [0, 1, 2].map(turn => pixels('#ffffff', sparks.filter((_, i) => i % 3 === turn))))))
    }
  }

  // -- The time of year --

  const flakes = (count, isNear) => Array.from({ length: count }, () => {
    const x = chance(-4, WIDTH)
    return drift(chance(isNear ? 7 : 11, isNear ? 11 : 19), [[x, -4], [x + 5, 18], [x - 2, 40], [x + 6, 62], [x + 1, 88]], pixels(isNear ? '#f4f4f7' : '#8e98a5', [[0, 0, 1, 1]]))
  }).join('')

  if ((weather === 'winter' || weather === 'newyear') && season !== 'carnival') {
    if (season !== 'independence') {
      sky.push(flakes(26, false))
      front.push(flakes(16, true))
      if (season !== 'newyearseve') middle.push(stand('snowman', 177, GROUND + 1))
    }
  }
  if (season === 'winter') {
    // The northern lights: three curtains that take over from each other.
    const lights = [0, 1, 2].map(turn => {
      const canvas = blank()
      for (let x = 0; x < WIDTH; x++) {
        const foot = 24 + Math.sin(x * 0.035 + turn * 0.9) * 8 + Math.sin(x * 0.09 + turn * 2) * 3
        const tall = 13 + Math.sin(x * 0.4 + turn) * 3 + Math.sin(x * 0.13) * 4
        for (let k = 0; k < tall; k++) {
          const strength = 1 - k / tall
          if ((x + k + turn) % 2 && strength < 0.45) continue
          dot(canvas, x, Math.round(foot - k), strength > 0.75 ? '#2f8f76' : strength > 0.45 ? '#22655c' : '#2c3f66')
        }
      }
      return paths(canvas)
    })
    sky.unshift(`<g opacity=".5">${lights.map((light, i) => `<g opacity="0">${light}<animate attributeName="opacity" dur="15s" begin="-${i * 5}s" repeatCount="indefinite" values="0;1;1;0;0;0" keyTimes="0;.25;.4;.65;.8;1"/></g>`).join('')}</g>`)
  }
  const isWarm = weather === 'summer' || weather === 'autumn'
  if (isWarm || season === 'independence') {
    middle.push(at(172, GROUND - 9, glow(0.9, '.9;1;.9', flip(160, ['fire1', 'fire2', 'fire3', 'fire2'].map(thing)))))
    for (let i = 0; i < 4; i++) middle.push(drift(chance(1.6, 2.8), [[176, 66], [174 + i, 58], [177 + i, 48]], glow(1.2, '1;.2;1', pixels('#ffb224', [[0, 0]]))))
  }
  if (weather === 'autumn') {
    for (let i = 0; i < 16; i++) {
      const x = chance(0, WIDTH)
      front.push(drift(chance(7, 13), [[x, -4], [x + 9, 16], [x - 3, 36], [x + 8, 58], [x + 2, 88]], thing(i % 3 ? 'leaf' : 'leaf2')))
    }
    front.push(stand('mushroom', 52, 80), stand('mushroom', 59, 82), stand('mushroom', 146, 82))
  }
  if (weather === 'summer') {
    for (let i = 0; i < 14; i++) {
      const [x, y] = [chance(4, 170), chance(48, 72)]
      front.push(drift(chance(6, 12), [[x, y], [x + 9, y - 6], [x + 2, y - 11], [x - 7, y - 4], [x, y]], glow(chance(2, 4), '0;0;1;1;0', pixels('#ffe08a', [[0, 0]]) + `<g opacity=".4">${pixels('#ffe08a', [[-1, 0], [1, 0], [0, -1], [0, 1]])}</g>`)))
    }
  }
  if (weather === '' || weather === 'summer') {
    for (const x of [10, 47, 83, 118, 152, 268]) front.push(stand('grass', x, 77 + (x % 4)))
  }
  if (weather === '') {
    for (const [i, x] of [22, 34, 66, 98, 131, 142, 180, 274].entries()) front.push(stand(i % 2 ? 'flower' : 'flower2', x, 80 + (i % 3)))
    for (let i = 0; i < 4; i++) {
      const [x, y] = [chance(20, 170), chance(48, 66)]
      front.push(drift(chance(9, 15), [[x, y], [x + 18, y - 8], [x + 34, y + 3], [x + 12, y + 7], [x, y]], flip(180, [thing('moth1'), thing('moth2')])))
    }
  }

  // -- Holidays: the small thing on the rock comes with him; here is the rest --

  if (season === 'christmas') {
    const bulbs = PINES.flatMap(([x, tall]) => Array.from({ length: Math.floor(tall / 4) }, (_, k) => [x + ((k * 5) % 7) - 3, GROUND - tall + 4 + k * 4]).filter(([bx, by]) => bx >= 0 && Math.abs(bx - x) <= Math.floor((by - GROUND + tall) * 0.17) + 1))
    const COLORS = ['#e5484d', '#ffb224', '#46a758', '#5b9dff']
    middle.push(flip(600, [0, 1].map(turn => COLORS.map((color, c) => pixels(color, bulbs.filter((_, i) => i % 4 === (c + turn * 2) % 4))).join(''))))
    front.push(stand('gift', 114, 82), stand('gift2', 124, 82), stand('gift', 60, 81))
    const from = when('howl')[1]
    front.push(travel([[from, -40, 6], [from + 2500, 90, 0], [from + 5000, 190, 3], [from + 7200, 290, -8]], flip(200, [thing('sleigh'), at(0, 1, thing('sleigh'))])))
  }
  if (season === 'halloween') {
    for (const [x, feet] of [[24, 82], [112, 81], [142, 83]]) front.push(at(x - 4, feet - 8, flip(380, [thing('pumpkin'), thing('pumpkinLit'), thing('pumpkinLit')])))
    for (let i = 0; i < 7; i++) {
      const y = chance(2, 34)
      front.push(drift(chance(8, 15), [[-12, y], [80, y - 8], [170, y + 9], [292, y - 6]], flip(150, [thing('batUp'), thing('batDown')])))
    }
    const from = when('look')[0] + 600
    middle.push(`<g opacity=".8">${travel([[from, 92, 74], [from + 1500, 95, 50], [from + 3000, 110, 46], [from + 4500, 104, 40], [from + 6000, 118, 20], [from + 7000, 124, -10]], thing('ghost'))}</g>`)
  }
  if (season === 'valentine') {
    for (let i = 0; i < 16; i++) {
      const x = chance(0, WIDTH)
      front.push(drift(chance(8, 15), [[x, 90], [x + 6, 60], [x - 4, 34], [x + 5, 10], [x, -9]], thing(i % 3 ? 'heartSmall' : 'heart')))
    }
  }
  if (season === 'easter') for (const [x, feet] of [[28, 82], [56, 80], [89, 83], [112, 81], [160, 82]]) front.push(stand('egg', x, feet))
  if (season === 'kingsday') {
    const COLORS = ['#ff8b3e', '#e5484d', '#f4f4f7', '#3f6fd1']
    const canvas = blank()
    for (let x = 0; x < WIDTH; x++) {
      const y = Math.round(2 + Math.sin(((x % 70) / 70) * Math.PI) * 4)
      dot(canvas, x, y, '#c6c6ce')
      if (x % 10 === 5) for (let k = 0; k < 5; k++) row(canvas, x - 2 + Math.floor((k + 1) / 2), y + 1 + k, 5 - 2 * Math.floor((k + 1) / 2), COLORS[Math.floor(x / 10) % 4])
    }
    front.push(paths(canvas))
    still.push(paths(canvas))
    for (let i = 0; i < 26; i++) {
      const x = chance(0, WIDTH)
      front.push(drift(chance(6, 11), [[x, -3], [x + 6, 28], [x - 4, 56], [x + 3, 88]], pixels(i % 4 ? '#ff8b3e' : COLORS[i % 3 + 1], [[0, 0, 2, 1]])))
    }
  }
  if (season === 'patrick') {
    const canvas = blank()
    for (const [i, color] of ['#8c3a3f', '#96643a', '#94863f', '#3f7a4b', '#3f5f96', '#66508c'].entries()) {
      for (let turn = 0; turn <= Math.PI; turn += 0.004) for (const half of [0, 0.5]) dot(canvas, Math.round(96 + Math.cos(turn) * (66 - i - half)), Math.round(76 - Math.sin(turn) * (72 - i - half)), color)
    }
    sky.push(glow(8, '.75;.4;.75', paths(canvas)))
    for (const [x, feet] of [[20, 82], [44, 80], [70, 83], [106, 81], [140, 82], [162, 80]]) front.push(stand('clover', x, feet))
  }
  if (season === 'sinterklaas') {
    front.push(stand('gift', 30, 82), stand('gift2', 40, 81), stand('gift', 112, 82), stand('gift2', 146, 82))
    for (let i = 0; i < 24; i++) {
      const x = chance(0, WIDTH)
      front.push(drift(chance(3.5, 6), [[x, -4], [x - 5, 88]], thing('nut')))
    }
  }
  if (season === 'animals') {
    for (let i = 0; i < 7; i++) {
      const x = chance(0, WIDTH)
      front.push(drift(chance(9, 15), [[x, 90], [x + 5, 40], [x, -8]], thing('heartSmall')))
    }
  }

  // -- And the days that night-wolf does not know --

  /** Four letters in the open sky, where the legend is on other nights. */
  const word = (letters, color, wrap) => {
    const left = Math.round(193 - letters.length * 6.5)
    const what = [...letters].map((letter, i) => at(left + i * 13, 8, pixels(Array.isArray(color) ? color[i % color.length] : color, SIGNS[letter].flatMap((one, y) => [...one].flatMap((bit, x) => (bit === '1' ? [[x * 2, y * 2, 2, 2]] : []))))))
    sky.push(wrap(what))
    still.push(what.join(''))
  }
  const inTurn = what => what.map((one, i) => fade([[when('howl')[0] + 900 + i * 350, 0], [when('howl')[0] + 1200 + i * 350, 1], [LOOP - 1500, 1], [LOOP - 400, 0]], one)).join('')
  /** Straight across, in front of everybody. */
  const cross = (from, lasts, feet, art, what) => front.push(travel([[from, -40, feet - sizeOf(art)[1]], [from + lasts, 290, feet - sizeOf(art)[1]]], what))

  if (season === 'newyearseve') {
    // Three, two, one; the cork; and the year.
    for (const [i, digit] of [3, 2, 1].entries()) {
      const from = 3100 + i * 1000
      sky.push(at(188, 7, fade([[from, 0], [from + 80, 1], [from + 700, 1], [from + 960, 0]], use(`d${digit}`, () => ''))))
    }
    middle.push(stand('bottle', 177, GROUND + 1), stand('glass', 112, GROUND + 5), stand('glass', 119, GROUND + 5))
    const pop = 6100
    front.push(during([[0, pop]], at(176, 60, thing('cork'))), travel([[pop, 176, 60], [pop + 250, 172, 34], [pop + 520, 164, 20], [pop + 900, 150, 24], [pop + 1500, 134, 84]], thing('cork')))
    const foam = [0, 1, 2].map(turn => pixels('#ffe08a', Array.from({ length: 11 }, (_, i) => [177 + Math.round(Math.sin(i * 2.1 + turn) * (2 + i * 0.6)), 60 - ((i * 3 + turn * 2) % 17)])) + pixels('#ffffff', Array.from({ length: 9 }, (_, i) => [177 + Math.round(Math.cos(i * 1.7 + turn) * (1 + i * 0.6)), 59 - ((i * 4 + turn * 3) % 19)])))
    front.push(during([[pop, pop + 3200], [21500, 23500]], flip(110, foam)))
  }
  if (season === 'braille') {
    // The name once more, for whoever reads with his fingers.
    const [from] = when('howl')
    ;[...NAME].forEach((letter, i) => {
      const place = k => [NAME_AT[0] + i * 18 + 4 + (k > 2 ? 4 : 0), 38 + (k % 3) * 3]
      const raised = [...BRAILLE[letter]].map(k => place(k - 1))
      middle.push(pixels('#333d4a', [0, 1, 2, 3, 4, 5].map(k => [...place(k), 2, 2])))
      middle.push(fade([[from + 600 + i * 320, 0], [from + 800 + i * 320, 1], [LOOP - 1500, 1], [LOOP - 500, 0]], pixels('#ffe08a', raised.map(([x, y]) => [x, y, 2, 2]))))
      still.push(pixels('#ffe08a', raised.map(([x, y]) => [x, y, 2, 2])))
    })
  }
  if (season === 'epiphany') {
    const star = pixels('#ffe08a', [[-1, -1, 3, 3], [-4, 0, 9, 1], [0, -5, 1, 11]]) + pixels('#ffffff', [[0, -1, 1, 3], [-1, 0, 3, 1]])
    const tail = pixels('#8a7a4a', Array.from({ length: 20 }, (_, k) => [4 + k, -2 - Math.floor(k / 3), 1, 1 + (k % 2)]))
    sky.push(at(196, 18, tail + glow(2.2, '1;.55;1', star)))
    still.push(at(196, 18, tail + star))
    for (let i = 0; i < 3; i++) for (const lap of [1200, 18500]) cross(lap + i * 1100, 13000, 83, 'camel1', flip(260, i % 2 ? [thing('camel2'), thing('camel1')] : [thing('camel1'), thing('camel2')]))
  }
  if (season === 'bluemonday') {
    for (let i = 0; i < 44; i++) {
      const x = chance(0, WIDTH + 20)
      ;(i % 2 ? sky : front).push(drift(chance(0.9, 1.6), [[x, -6], [x - 12, 88]], pixels(i % 2 ? '#3d5675' : '#6f93bd', [[0, 0, 1, 3]])))
    }
    for (const [x, y, seconds] of [[-20, 1, 70], [-20, 6, 95], [-20, 3, 120]]) sky.push(drift(seconds, [[x, y], [290, y]], thing('cloud')))
    // Even this day gets better.
    front.push(`<rect width="${WIDTH}" height="${HEIGHT}" fill="#2b62c4" opacity=".24"><animate attributeName="opacity" dur="${LOOP}ms" repeatCount="indefinite" keyTimes="0;.42;.55;.85;1" values=".3;.3;.08;.08;.3"/></rect>`)
  }
  if (season === 'goodfriday') {
    const crosses = pixels('#aeb5bf', [[176, 23, 1, 19], [171, 28, 11, 1], [160, 34, 1, 14], [157, 38, 7, 1], [192, 34, 1, 14], [189, 38, 7, 1]])
    const light = pixels('#8f7f55', Array.from({ length: 36 }, (_, k) => [Math.round(176 + Math.cos((k * Math.PI) / 18) * 13), Math.round(29 + Math.sin((k * Math.PI) / 18) * 13)]))
    middle.push(crosses, glow(7, '.2;.9;.2', light))
    still.push(crosses)
  }
  if (season === 'ascension') {
    const rays = [-3, -1, 1, 3].map(way => {
      const canvas = blank()
      for (let k = 0; k < 40; k++) for (let w = 0; w < 3; w++) dot(canvas, Math.round(192 + way * (2 + k * 0.3)) + w, 9 + k, '#ffe9b0')
      return paths(canvas)
    })
    sky.push(rays.map(ray => `<g opacity=".3">${glow(chance(4, 8), '.35;1;.35', ray)}</g>`).join(''), at(176, 6, thing('cloud')), at(192, 5, thing('cloud')), at(184, 2, thing('cloud')))
    for (let i = 0; i < 6; i++) {
      const x = chance(20, 150)
      front.push(drift(chance(12, 18), [[x, 90], [x + 25, 58], [x + 50, 34], [x + 78, -10]], flip(190, [thing('dove1'), thing('dove2')])))
    }
    // Early risers walk through the dew.
    for (let i = 0; i < 18; i++) front.push(glow(chance(1.4, 3.4), '0;1;0', pixels('#d7f5ff', [[Math.floor(chance(0, WIDTH)), 76 + Math.floor(chance(0, 7))]])))
  }
  if (season === 'mothersday' || season === 'fathersday') {
    const isMother = season === 'mothersday'
    word(isMother ? 'MAMA' : 'PAPA', isMother ? '#ff8fa3' : '#8fb8ff', inTurn)
    if (isMother) {
      front.push(stand('bouquet', 177, 76))
      for (const x of [18, 42, 60, 92, 110, 146]) front.push(stand('tulip', x, 80 + (x % 4)))
    } else front.push(stand('trophy', 112, 81), stand('tie', 124, 82), stand('gift', 146, 83))
    for (const [place, x] of [[0, 160], [1, 136]]) for (let i = 0; i < 3; i++) front.push(drift(4.5 + place, [[x, 48], [x + 4, 36], [x - 3, 22], [x + 2, 8]], glow(4.5 + place, '0;1;.8;0', thing('heartSmall'))))
  }
  if (season === 'pentecost') {
    const from = when('look')[0]
    const flames = [[138, 42], [162, 42], [236, 22]].map(([x, y]) => at(x, y, flip(170, [thing('flame'), at(0, -1, thing('flame'))])))
    front.push(fade([[from, 0], [from + 1200, 1], [when('look')[1], 1], [when('look')[1] + 900, 0]], flames.join('')))
    front.push(along([[0, 200, 6], [from - 1500, 196, 4], [from + 800, 186, 20], [from + 4000, 190, 16], [from + 7500, 184, 20], [LOOP - 3000, 206, 8], [LOOP, 200, 6]], flip(210, [thing('dove1'), thing('dove2')])))
    sky.push(glow(5, '.3;1;.3', pixels('#8f7f55', Array.from({ length: 48 }, (_, k) => [Math.round(194 + Math.cos((k * Math.PI) / 24) * (k % 2 ? 17 : 21)), Math.round(20 + Math.sin((k * Math.PI) / 24) * (k % 2 ? 15 : 18))]))))
  }
  if (season === 'thanksgiving') {
    front.push(stand('pie', 112, 82), stand('corn', 124, 82), stand('pumpkin', 26, 82), stand('corn', 37, 82))
    const run = flip(110, [thing('turkey1'), thing('turkey2')])
    // He has a reason to be in a hurry today.
    for (const [from, lasts] of [[600, 5200], [when('watch')[0], 3600], [when('chase')[0] + 300, 2600]]) cross(from, lasts, 83, 'turkey1', run)
  }
  if (season === 'blackfriday') {
    word('SALE', '#ff5d62', what => glow(3.1, '1;1;.2;1;.35;1;1;1', what.join('')))
    for (const [x, tall] of [[14, 14], [41, 12], [57, 9], [87, 6], [101, 8]]) middle.push(at(x - 2, GROUND - tall, thing('tag')))
    for (let i = 0; i < 9; i++) {
      const x = chance(0, WIDTH)
      front.push(drift(chance(6, 11), [[x, -8], [x + 7, 20], [x - 5, 50], [x + 4, 90]], thing('tag')))
    }
    for (const [from, lasts] of [[900, 4200], [2000, 4400], [when('watch')[0], 3200], [when('watch')[0] + 900, 3600]]) cross(from, lasts, 83, 'cart', thing('cart') + at(-9, 2, flip(130, [thing('rabbitHop'), at(0, -1, thing('rabbitHop'))])))
  }
  if (season === 'cybermonday') {
    for (let i = 0; i < 30; i++) {
      const x = Math.floor(i * 9.4)
      const code = Array.from({ length: 6 }, (_, k) => `<g opacity="${round(0.12 + k * 0.13)}">${at(0, k * 6, thing(k === 5 ? 'zeroLit' : chance() > 0.5 ? 'zero' : 'one'))}</g>`).join('')
      sky.push(drift(chance(4, 9), [[x, -38], [x, 86]], code))
    }
    // Now and then the name is not quite received.
    const shadow = color => paths(new Map([...nameOn(blank(), undefined, true)].map(([i]) => [i, color])))
    const faults = [when('howl')[0], when('look')[0] + 2000, when('watch')[0] + 1000, when('wink')[0]].flatMap(ms => [[ms, ms + 90], [ms + 180, ms + 300], [ms + 380, ms + 430]])
    middle.push(during(faults, `<g opacity=".75">${at(-3, 1, shadow('#00d5ff'))}${at(3, -1, shadow('#ff3d71'))}</g>`))
    // Follow him.
    for (const [from, lasts] of [[1500, 4200], [when('watch')[0], 4600]]) cross(from, lasts, 82, 'whiteRabbit', flip(130, [thing('whiteRabbit'), at(0, -2, thing('whiteRabbit'))]))
    front.push(pixels('#1f6f4a', [[0, 78, WIDTH, 1], [0, 82, WIDTH, 1], ...Array.from({ length: 24 }, (_, i) => [i * 12, 75, 1, 9])]))
  }

  const COLORFUL = ['#ff5d62', '#ffb224', '#46a758', '#5b9dff', '#ff8fa3', '#f4f4f7']
  const confetti = (count, colors) => {
    for (let i = 0; i < count; i++) {
      const x = chance(0, WIDTH)
      ;(i % 3 ? sky : front).push(drift(chance(5, 10), [[x, -3], [x + 7, 26], [x - 5, 56], [x + 4, 88]], pixels(colors[i % colors.length], [[0, 0, 1 + (i % 2), 1]])))
    }
  }
  if (season === 'remembrance') {
    // Half-mast, a few candles, and nobody makes a sound.
    const pole = pixels('#8e8e98', [[177, 38, 1, 37]])
    const flag = at(178, 50, thing('flagTop'))
    const candles = [[112, 82], [120, 80], [128, 83], [136, 81], [146, 83]]
    middle.push(`<g opacity=".85">${pole}${flag}</g>`)
    for (const [x, feet] of candles) front.push(at(x - 1, feet - 6, `<g opacity=".22">${glow(chance(2, 4), '.6;1;.6', pixels('#ffb224', [[-2, -1, 7, 4], [-1, -2, 5, 6]]))}</g>` + flip(420 + Math.round(chance(0, 260)), [thing('candle1'), thing('candle2')])))
    still.push(`${pole}${flag}`)
  }
  if (season === 'liberation') {
    word('VRIJ', ['#ff5d62', '#f4f4f7', '#5b9dff', '#ff8b3e'], inTurn)
    // In top, with the orange pennant.
    const pole = pixels('#c6c6ce', [[177, 36, 1, 39]]) + pixels('#ff8b3e', [[178, 34, 12, 1], [178, 35, 7, 1]])
    middle.push(pole, at(178, 38, flip(340, [thing('flagTop'), thing('flagWave')])))
    // The fire of freedom.
    front.push(at(108, 68, pixels('#5d5d66', [[1, 9, 7, 1], [3, 10, 3, 5]]) + flip(150, ['fire1', 'fire2', 'fire3', 'fire2'].map(thing))))
    confetti(36, ['#ff5d62', '#f4f4f7', '#5b9dff', '#ff8b3e'])
  }
  if (season === 'carnival') {
    word('ALAAF', ['#ff5d62', '#ffb224', '#46a758'], inTurn)
    confetti(70, COLORFUL)
    for (let i = 0; i < 7; i++) {
      const x = chance(20, 170)
      front.push(drift(chance(4, 7), [[x, 62], [x + 6, 46], [x - 2, 30], [x + 5, 8], [x, -8]], thing('note')))
    }
    for (const [from, lasts] of [[1000, 9500], [when('watch')[0], 8500]]) cross(from, lasts, 83, 'float', flip(280, [thing('float'), at(0, -1, thing('float'))]))
  }
  if (season === 'sintmaarten') {
    const KINDS = ['lanternA', 'lanternB', 'lanternC']
    const LIGHT = ['#ff8b3e', '#7de0c3', '#ff8fa3']
    const lit = kind => `<g opacity=".2">${glow(chance(1.5, 3), '.6;1;.6', pixels(LIGHT[kind], [[-2, 0, 11, 7], [0, -2, 7, 11]]))}</g>` + thing(KINDS[kind])
    // In the trees, and past the doors in procession.
    for (const [i, [x, y]] of [[10, 58], [37, 60], [53, 63], [97, 62], [76, 60]].entries()) middle.push(at(x, y, lit(i % 3)))
    const walker = i => at(0, 0, flip(300, [thing('rabbitHop'), at(0, -1, thing('rabbitSit'))])) + pixels('#8e8e98', [[8, -7, 1, 10], [9, -7, 4, 1]]) + at(10, -6, lit(i % 3))
    for (const start of [900, 18500]) for (let i = 0; i < 5; i++) cross(start + i * 900, 12000, 82, 'rabbitSit', walker(i))
  }
  if (rare === 'redmoon') {
    // Red light on everything, and more of them in the forest than on other nights.
    const halo = [[46, '.10'], [36, '.14'], [28, '.2']].map(([r, opacity]) => `<g opacity="${opacity}">${paths(new Map(Array.from({ length: 2 * r + 1 }, (_, y) => Array.from({ length: 2 * r + 1 }, (_, x) => [x - r, y - r])).flat().filter(([x, y]) => x * x + y * y <= r * r && MOON[0] + x < WIDTH && MOON[1] + y >= 0 && MOON[1] + y < HEIGHT).map(([x, y]) => [(MOON[1] + y) * WIDTH + MOON[0] + x, '#c8323a'])))}</g>`)
    sky.unshift(glow(6, '.7;1;.7', halo.join('')))
    still.unshift(halo.join(''))
    for (const [i, [x, y]] of [[12, 64], [26, 68], [44, 63], [57, 69], [86, 67], [99, 65], [110, 69]].entries()) middle.push(during([[2500 + i * 700, LOOP * 0.45 + i * 300], [LOOP * 0.45 + 160 + i * 300, LOOP - 1500 - i * 400]], pixels('#ff5d4a', [[x, y], [x + 3, y]])))
    front.push(`<rect width="${WIDTH}" height="${HEIGHT}" fill="#8c1420" opacity=".13"/>`)
  }
  if (rare === 'whitewolf') {
    // He is not from here, and he glitters.
    for (let i = 0; i < 26; i++) {
      const [x, y] = [Math.floor(chance(184, 278)), Math.floor(chance(26, 73))]
      front.push(glow(chance(1.2, 3.2), '0;0;1;0', pixels('#d7f5ff', i % 4 ? [[x, y]] : [[x, y - 1, 1, 3], [x - 1, y, 3, 1]])))
    }
    for (let i = 0; i < 14; i++) {
      const x = chance(0, WIDTH)
      sky.push(drift(chance(9, 16), [[x, 88], [x + 6, 50], [x - 4, 20], [x + 3, -5]], glow(chance(1.5, 3), '.2;1;.2', pixels('#9fd8ff', [[0, 0]]))))
    }
  }

  // -- Somebody walked here before you --

  if (when('wink') && story !== 'fireworks') {
    const [from] = when('wink')
    ;[[196, 79], [206, 77], [216, 80], [226, 78], [236, 80], [246, 78], [256, 80], [266, 78]].forEach(([x, y], i) => front.push(fade([[from + i * 170, 0], [from + i * 170 + 60, 0.8], [LOOP - 1500, 0.8], [LOOP - 500, 0]], at(x, y, pixels('#17171b', [[0, 0], [2, 0], [0, 2, 3, 1], [1, 1]])))))
  }

  // -- All together --

  const scenery = land(weather === 'newyear' && season === 'independence' ? 'summer' : weather)
  nameOn(scenery)
  const wolf = played('w', wolfFilm, key => {
    const drawn = drawnWolf(key, dress)
    return rare ? new Map([...drawn].map(([i, color]) => [i, RARE[rare][color] ?? color])) : drawn
  }, isSilent ? 'wish:8' : 'howl:3')
  // The first of January is for the whole family.
  const pups = (season === 'newyear' ? [3, 2, 1, 0] : [1, 0]).map(place => {
    const pup = played(`p${place}`, pupFilm(place), key => {
      const [pose, isBeat] = key.split(':')
      const drawn = lay(blank(), pupAt(place, place, pose, isBeat === 'true').map(rect => ({ ...rect, x: rect.x - 8 })), PACK)
      if (season === 'carnival') {
        // A hat that stays on whatever he does.
        const nod = pose === 'hop' ? -4 : pose === 'howl' ? 3 : pose === 'look' ? -1 : isBeat === 'true' ? 1 : 0
        const [x, y] = [PACK[0] + 78 - place * 24 - 8 + (pose === 'howl' ? 3 : 7), PACK[1] + 18 + nod]
        stampSprite(drawn, place ? 'hatGreen' : 'hatRed', x, y)
      }
      return drawn
    }, isSilent ? 'work:false' : 'howl:false')
    const move = pup.same + pup.move
    return { move: place === 0 && pupLift.length ? along(pupLift.map(([ms, y]) => [ms, 0, y]), move) : move, still: pup.same + pup.still }
  })

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH * SCALE}" height="${HEIGHT * SCALE}" viewBox="0 0 ${WIDTH} ${HEIGHT}" shape-rendering="crispEdges" role="img" aria-label="${NAME}">` +
    '<!-- You read the source? Then you belong to the pack. Awoo! -->' +
    // Whoever asks for less motion sees them all howl, but still.
    '<style>.still{display:none}@media (prefers-reduced-motion:reduce){.move{display:none}.still{display:inline}}</style>' +
    '@DEFS@' +
    `${paths(back)}<g class="move">${sky.join('')}</g><g class="still">${still.join('')}</g>${paths(scenery)}<g class="move">${middle.join('')}</g>` +
    `${wolf.same}<g class="move">${wolf.move}${pups.map(pup => pup.move).join('')}${front.join('')}</g>` +
    `<g class="still">${wolf.still}${pups.map(pup => pup.still).join('')}</g></svg>\n`
  const all = svg.replace('@DEFS@', () => `<defs>${[...defs].map(([name, what]) => `<g id="${name}">${what}</g>`).join('')}</defs>`)
  return { svg: all, loop: LOOP, acts: acts.map((act, i) => [act, lengthOf(acts.slice(0, i).flatMap(one => ACTS[one]))]) }
}

mkdirSync(new URL('assets/year/', import.meta.url), { recursive: true })
const HOLIDAYS = ['valentine', 'patrick', 'easter', 'kingsday', 'animals', 'halloween', 'sinterklaas', 'christmas']
const ALL = [
  ...['spring', 'summer', 'autumn', 'winter'].flatMap(name => ['legend', 'visitors'].map(story => [`${name}-${story}`, name === 'spring' ? '' : name, story])),
  ...HOLIDAYS.map(name => [name, name, 'legend']),
  ['newyear', 'newyear', 'fireworks'],
  ['newyearseve', 'newyearseve', 'fireworks'],
  ['bluemonday', 'bluemonday', 'blue'],
  ['goodfriday', 'goodfriday', 'quiet'],
  ...['braille', 'epiphany', 'ascension', 'mothersday', 'pentecost', 'fathersday', 'thanksgiving', 'blackfriday', 'cybermonday', 'liberation', 'carnival', 'sintmaarten'].map(name => [name, name, 'plain']),
  ['remembrance', 'remembrance', 'silent'],
  ...['spring', 'summer', 'autumn', 'winter'].flatMap(name => Object.keys(RARE).map(rare => [`${name}-${rare}`, name === 'spring' ? '' : name, 'legend', rare])),
  ['independence', 'independence', 'fireworks'],
]
for (const [name, season, story, rare] of ALL) {
  const { svg, loop, acts } = banner(season, story, rare)
  writeFileSync(new URL(`assets/year/${name}.svg`, import.meta.url), svg)
  console.log(`${name.padEnd(17)} ${String(Math.round(svg.length / 1024)).padStart(4)} kB  ${(loop / 1000).toFixed(1)} s  ${process.argv.includes('-v') ? acts.map(([act, ms]) => `${act} ${(ms / 1000).toFixed(1)}`).join(', ') : ''}`)
}
