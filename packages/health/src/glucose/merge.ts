import type { CarbEntry, GlucoseReading, GlucoseSourceType, InsulinDose } from './types'

/**
 * The same sensor or pump often reaches an app twice: Dexcom's API and the
 * Dexcom app's writes to Apple Health, or Loop's Nightscout uploads and its
 * Apple Health writes. Counting both doubles insulin totals and skews time in
 * range, so overlapping sources are merged, the most direct one winning.
 */

/** Most direct first: a manufacturer's own API, then hubs, then the phone's health store, then hand entry. */
export const GLUCOSE_SOURCE_PRIORITY: readonly GlucoseSourceType[] = ['dexcom', 'libre', 'nightscout', 'tidepool', 'apple_health', 'health_connect', 'manual']

function rank(source: GlucoseSourceType, priority: readonly GlucoseSourceType[]): number {
  const index = priority.indexOf(source)
  return index === -1 ? priority.length : index
}

const ms = (iso: string): number => Date.parse(iso)

/**
 * CGM readings from several sources as one series: a reading is dropped when
 * a more direct source has one within `windowMs` (default 2.5 minutes, half a
 * five-minute sensor interval). Fingersticks are all kept: two meters never
 * report the same drop of blood.
 */
export function mergeGlucoseReadings(readings: GlucoseReading[], options: { windowMs?: number, priority?: readonly GlucoseSourceType[] } = {}): GlucoseReading[] {
  const windowMs = options.windowMs ?? 150_000
  const priority = options.priority ?? GLUCOSE_SOURCE_PRIORITY
  const cgm = readings
    .filter(r => r.kind === 'cgm')
    .map(r => ({ reading: r, t: ms(r.timestamp), r: rank(r.source, priority) }))
    .sort((a, b) => a.r - b.r || a.t - b.t)

  // Grid-bucketed O(N) neighbor lookup: each bucket spans `windowMs`, so any
  // neighbor within `windowMs` is guaranteed to lie in bucket b-1, b, or b+1.
  const bucketSize = Math.max(1, windowMs)
  const buckets = new Map<number, number[]>()
  const kept: Array<{ reading: GlucoseReading, t: number }> = []

  for (const item of cgm) {
    const b = Math.floor(item.t / bucketSize)
    let near = false
    for (let k = b - 1; k <= b + 1 && !near; k++) {
      const list = buckets.get(k)
      if (!list) continue
      for (let i = 0; i < list.length; i++) {
        if (Math.abs(list[i]! - item.t) <= windowMs) {
          near = true
          break
        }
      }
    }
    if (near) continue
    kept.push(item)
    const list = buckets.get(b)
    if (list) list.push(item.t)
    else buckets.set(b, [item.t])
  }

  const nonCgm = readings.filter(r => r.kind !== 'cgm').map(r => ({ reading: r, t: ms(r.timestamp) }))
  return [...kept, ...nonCgm].sort((a, b) => a.t - b.t).map(item => item.reading)
}

/**
 * Insulin doses from several sources as one list: a bolus is the same dose
 * as another source's bolus within `windowMs` (default 2 minutes) of nearly
 * the same size; a basal segment the same as another's starting within the
 * window. The more direct source's copy stays.
 */
export function mergeInsulinDoses(doses: InsulinDose[], options: { windowMs?: number, priority?: readonly GlucoseSourceType[] } = {}): InsulinDose[] {
  const windowMs = options.windowMs ?? 120_000
  const priority = options.priority ?? GLUCOSE_SOURCE_PRIORITY
  const ordered = doses
    .map(dose => ({ dose, t: ms(dose.timestamp), r: rank(dose.source, priority) }))
    .sort((a, b) => a.r - b.r || a.t - b.t)

  const bucketSize = Math.max(1, windowMs)
  const buckets = new Map<string, Array<{ dose: InsulinDose, t: number }>>()
  const kept: Array<{ dose: InsulinDose, t: number }> = []

  for (const item of ordered) {
    const b = Math.floor(item.t / bucketSize)
    let duplicate = false
    for (let k = b - 1; k <= b + 1 && !duplicate; k++) {
      const list = buckets.get(`${item.dose.kind}:${k}`)
      if (!list) continue
      for (let i = 0; i < list.length; i++) {
        const other = list[i]!
        if (other.dose.source !== item.dose.source
          && Math.abs(other.t - item.t) <= windowMs
          && (item.dose.kind === 'basal' || Math.abs(other.dose.units - item.dose.units) <= Math.max(0.05, other.dose.units * 0.02))) {
          duplicate = true
          break
        }
      }
    }
    if (duplicate) continue
    kept.push(item)
    const key = `${item.dose.kind}:${b}`
    const list = buckets.get(key)
    if (list) list.push(item)
    else buckets.set(key, [item])
  }
  return kept.sort((a, b) => a.t - b.t).map(item => item.dose)
}

/** Carb entries from several sources as one list: the same grams within `windowMs` (default 5 minutes) is one meal. */
export function mergeCarbEntries(entries: CarbEntry[], options: { windowMs?: number, priority?: readonly GlucoseSourceType[] } = {}): CarbEntry[] {
  const windowMs = options.windowMs ?? 300_000
  const priority = options.priority ?? GLUCOSE_SOURCE_PRIORITY
  const ordered = entries
    .map(entry => ({ entry, t: ms(entry.timestamp), r: rank(entry.source, priority) }))
    .sort((a, b) => a.r - b.r || a.t - b.t)

  const bucketSize = Math.max(1, windowMs)
  const buckets = new Map<string, Array<{ entry: CarbEntry, t: number }>>()
  const kept: Array<{ entry: CarbEntry, t: number }> = []

  for (const item of ordered) {
    const b = Math.floor(item.t / bucketSize)
    let duplicate = false
    for (let k = b - 1; k <= b + 1 && !duplicate; k++) {
      const list = buckets.get(`${item.entry.grams}:${k}`)
      if (!list) continue
      for (let i = 0; i < list.length; i++) {
        const other = list[i]!
        if (other.entry.source !== item.entry.source && Math.abs(other.t - item.t) <= windowMs) {
          duplicate = true
          break
        }
      }
    }
    if (duplicate) continue
    kept.push(item)
    const key = `${item.entry.grams}:${b}`
    const list = buckets.get(key)
    if (list) list.push(item)
    else buckets.set(key, [item])
  }
  return kept.sort((a, b) => a.t - b.t).map(item => item.entry)
}
