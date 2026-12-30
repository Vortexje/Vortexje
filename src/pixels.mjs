/** The pixel canvas of the banner, and its translation into SVG paths. */

export const WIDTH = 280
export const HEIGHT = 84

export const blank = () => new Map()
export const dot = (canvas, x, y, color) => {
  if (x >= 0 && y >= 0 && x < WIDTH && y < HEIGHT) canvas.set(y * WIDTH + x, color)
}
export const row = (canvas, x, y, w, color) => {
  for (let i = 0; i < w; i++) dot(canvas, x + i, y, color)
}
/** Lays rectangles of the night-wolf project on the canvas. */
export const lay = (canvas, rects, [dx, dy]) => {
  for (const { x, y, w, h, color } of rects) for (let i = 0; i < h; i++) row(canvas, x + dx, y + dy + i, w, color)
  return canvas
}
export function line(canvas, [x0, y0], [x1, y1], paint) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))
  for (let i = 0; i <= steps; i++) {
    const color = typeof paint === 'function' ? paint(i, steps) : paint
    if (color) dot(canvas, Math.round(x0 + ((x1 - x0) * i) / steps), Math.round(y0 + ((y1 - y0) * i) / steps), color)
  }
}

/** One path for each colour, of rectangles as large as they come. */
export function paths(canvas) {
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
