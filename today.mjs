/**
 * Hangs up the banner of the day: copies one of assets/year to assets/banner.svg.
 *
 *   node today.mjs              the banner for today, in the Netherlands
 *   node today.mjs 2026-10-31   the banner for another day
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

/** Easter Sunday as [month, day], by the rule for the calendar in use since 1583. */
function easterOf(year) {
  const [a, b, c] = [year % 19, Math.floor(year / 100), year % 100]
  const d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - (c % 4)) % 7
  const days = d + e - 7 * Math.floor((a + 11 * d + 22 * e) / 451) + 114
  return [Math.floor(days / 31), (days % 31) + 1]
}

const DAYS = {
  '1-1': 'newyear', '2-14': 'valentine', '3-17': 'patrick', '4-27': 'kingsday', '7-4': 'independence', '10-4': 'animals', '10-31': 'halloween',
  '12-5': 'sinterklaas', '12-24': 'christmas', '12-25': 'christmas', '12-26': 'christmas', '12-31': 'newyear',
}

/** The name of the banner for a day written as `2026-12-31`. The two stories of a season take turns, a week each. */
export function bannerOf(day) {
  const [year, month, date] = day.split('-').map(Number)
  const number = Date.UTC(year, month - 1, date) / 86_400_000
  const [easterMonth, easterDay] = easterOf(year)
  const sinceEaster = number - Date.UTC(year, easterMonth - 1, easterDay) / 86_400_000
  if (sinceEaster === 0 || sinceEaster === 1) return 'easter'
  const holiday = DAYS[`${month}-${date}`]
  if (holiday) return holiday
  const season = month === 12 || month < 3 ? 'winter' : month < 6 ? 'spring' : month < 9 ? 'summer' : 'autumn'
  return `${season}-${Math.floor(number / 7) % 2 ? 'visitors' : 'legend'}`
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const day = process.argv[2] ?? new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' })
  if (!/^\d{4}-\d\d-\d\d$/.test(day)) throw new Error(`Not a day: ${day}`)
  const name = bannerOf(day)
  // The sky says which year begins: on the last day of the old one that is the next.
  const year = String(Number(day.slice(0, 4)) + (day.endsWith('12-31') ? 1 : 0))
  const svg = readFileSync(new URL(`assets/year/${name}.svg`, import.meta.url), 'utf8').replace(/href="#d\d" data-year="(\d)"/g, (_, i) => `href="#d${year[i]}" data-year="${i}"`)
  const banner = new URL('assets/banner.svg', import.meta.url)
  const isOther = !existsSync(banner) || readFileSync(banner, 'utf8') !== svg
  if (isOther) writeFileSync(banner, svg)
  console.log(`${day}: ${name}${isOther ? '' : ' (hangs there already)'}`)
}
