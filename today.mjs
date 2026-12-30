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
  '12-5': 'sinterklaas', '12-24': 'christmas', '12-25': 'christmas', '12-26': 'christmas', '12-31': 'newyearseve',
  '1-4': 'braille', '1-6': 'epiphany', '5-5': 'liberation', '11-11': 'sintmaarten',
}

/** Days that are so many days before or after Easter Sunday. */
const AROUND_EASTER = { '-2': 'goodfriday', 0: 'easter', 1: 'easter', 39: 'ascension', 49: 'pentecost', 50: 'pentecost' }

/** Days such as the second Sunday of May; Sunday is 0. */
function weekdayOf(month, date, weekday) {
  const nth = Math.ceil(date / 7)
  if (month === 1 && weekday === 1 && nth === 3) return 'bluemonday'
  if (month === 5 && weekday === 0 && nth === 2) return 'mothersday'
  if (month === 6 && weekday === 0 && nth === 3) return 'fathersday'
  if (month === 11 && weekday === 4 && nth === 4) return 'thanksgiving'
  // These two follow Thanksgiving, and the last can fall in December.
  if (month === 11 && weekday === 5 && date >= 23 && date <= 29) return 'blackfriday'
  if (weekday === 1 && ((month === 11 && date >= 26) || (month === 12 && date <= 2))) return 'cybermonday'
  return undefined
}

/** A few nights a year are unlike all others. Which ones looks like chance, but a day always gives the same answer. */
function rareOn(number) {
  let mixed = Math.imul(number ^ (number >>> 7), 0x9e3779b1)
  mixed = Math.imul(mixed ^ (mixed >>> 15), 0x85ebca6b)
  const lot = ((mixed ^ (mixed >>> 13)) >>> 0) % 120
  return lot === 0 ? 'redmoon' : lot === 1 ? 'whitewolf' : undefined
}

/** The name of the banner for a day written as `2026-12-31`. The two stories of a season take turns, a week each. */
export function bannerOf(day) {
  const [year, month, date] = day.split('-').map(Number)
  const number = Date.UTC(year, month - 1, date) / 86_400_000
  const [easterMonth, easterDay] = easterOf(year)
  const sinceEaster = number - Date.UTC(year, easterMonth - 1, easterDay) / 86_400_000
  // On the fourth of May nothing else counts.
  if (month === 5 && date === 4) return 'remembrance'
  // Mother's Day comes first when it is Whitsun as well: that has a Monday too.
  const holiday = (month === 5 && date === 5 ? DAYS['5-5'] : undefined) ?? weekdayOf(month, date, new Date(number * 86_400_000).getUTCDay()) ?? AROUND_EASTER[sinceEaster] ?? DAYS[`${month}-${date}`]
  if (holiday) return holiday
  if (sinceEaster >= -49 && sinceEaster <= -47) return 'carnival'
  const season = month === 12 || month < 3 ? 'winter' : month < 6 ? 'spring' : month < 9 ? 'summer' : 'autumn'
  return `${season}-${rareOn(number) ?? (Math.floor(number / 7) % 2 ? 'visitors' : 'legend')}`
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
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
