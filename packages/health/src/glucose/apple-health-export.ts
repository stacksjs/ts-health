import type { PhoneHealthSample } from './phone'
import type { CarbEntry, GlucoseDriver, GlucoseRange, GlucoseReading, InsulinDose, PumpStatus } from './types'
import { createHash } from 'node:crypto'
import { closeSync, existsSync, openSync, readSync } from 'node:fs'
import { fromPhoneSamples } from './phone'
import { GlucoseSourceError } from './types'
import { inRange, rangeMs } from './units'

const TYPES = {
  HKQuantityTypeIdentifierBloodGlucose: 'glucose',
  HKQuantityTypeIdentifierInsulinDelivery: 'insulin',
  HKQuantityTypeIdentifierDietaryCarbohydrates: 'carbs',
} as const

/** Only the three diabetes record types, self-closing or with their metadata entries. */
const RECORD = /<Record\s+([^>]*?type="(HKQuantityTypeIdentifier(?:BloodGlucose|InsulinDelivery|DietaryCarbohydrates))"[^>]*?)(?:\/>|>([\s\S]*?)<\/Record>)/g

function decodeXmlEntities(value: string): string {
  if (!value.includes('&'))
    return value
  return value.replace(/&(?:#(\d+)|#x([\da-fA-F]+)|([a-zA-Z]+));/g, (full, dec, hex, named) => {
    if (dec) {
      const cp = Number.parseInt(dec, 10)
      return Number.isFinite(cp) && cp >= 0 && cp <= 0x10FFFF ? String.fromCodePoint(cp) : full
    }
    if (hex) {
      const cp = Number.parseInt(hex, 16)
      return Number.isFinite(cp) && cp >= 0 && cp <= 0x10FFFF ? String.fromCodePoint(cp) : full
    }
    switch (named) {
      case 'lt': return '<'
      case 'gt': return '>'
      case 'quot': return '"'
      case 'apos': return '\''
      case 'amp': return '&'
      default: return full
    }
  })
}

function attr(attrs: string, name: string): string {
  const raw = new RegExp(`\\b${name}="([^"]*)"`).exec(attrs)?.[1] ?? ''
  return decodeXmlEntities(raw)
}

/** "2026-10-14 23:30:00 -0700", as an export writes it, in epoch milliseconds. */
export function appleExportTime(value: string): number {
  const match = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) ([+-]\d{2})(\d{2})$/.exec(value.trim())
  return Date.parse(match ? `${match[1]}T${match[2]}${match[3]}:${match[4]}` : value)
}

function collectSamplesFromChunk(
  xml: string,
  out: { glucose: PhoneHealthSample[], insulin: PhoneHealthSample[], carbs: PhoneHealthSample[] },
): void {
  for (const match of xml.matchAll(RECORD)) {
    const attrs = match[1]!
    const kind = TYPES[match[2] as keyof typeof TYPES]
    const startDate = appleExportTime(attr(attrs, 'startDate'))
    const endDate = appleExportTime(attr(attrs, 'endDate')) || startDate
    const rawValue = attr(attrs, 'value').trim()
    if (!rawValue) continue
    const value = Number(rawValue)
    if (!Number.isFinite(startDate) || !Number.isFinite(value)) continue
    const sourceName = attr(attrs, 'sourceName')
    const reason = /key="HKInsulinDeliveryReason"\s+value="(\d)"/.exec(match[3] ?? '')?.[1]
    out[kind].push({
      id: createHash('sha1').update(`${match[2]}|${sourceName}|${startDate}|${endDate}|${value}`).digest('hex').slice(0, 32),
      value,
      unit: attr(attrs, 'unit'),
      startDate,
      endDate,
      sourceName,
      deviceName: /name:([^,>]+)/.exec(attr(attrs, 'device'))?.[1]?.trim() || undefined,
      ...(reason === '1' ? { insulinReason: 'basal' as const } : reason === '2' ? { insulinReason: 'bolus' as const } : {}),
    })
  }
}

/**
 * The glucose, insulin and carbs in an Apple Health export (export.xml), in
 * the same shape Craft's `health.getSamples()` answers. An export has no
 * sample UUIDs, so each id is a hash of the record's type, source, times and
 * value: the same record in a later export keeps its id.
 */
export function appleExportGlucoseSamples(xml: string): { glucose: PhoneHealthSample[], insulin: PhoneHealthSample[], carbs: PhoneHealthSample[] } {
  const out = { glucose: [] as PhoneHealthSample[], insulin: [] as PhoneHealthSample[], carbs: [] as PhoneHealthSample[] }
  collectSamplesFromChunk(xml, out)
  return out
}

/**
 * Stream-parses a potentially multi-gigabyte Apple Health `export.xml` file in
 * bounded chunks so it never allocates the entire XML file as one JS string.
 */
export function appleExportGlucoseSamplesFromFile(filePath: string): { glucose: PhoneHealthSample[], insulin: PhoneHealthSample[], carbs: PhoneHealthSample[] } {
  if (!existsSync(filePath))
    throw new GlucoseSourceError(`Apple Health export not found: ${filePath}`)

  const out = { glucose: [] as PhoneHealthSample[], insulin: [] as PhoneHealthSample[], carbs: [] as PhoneHealthSample[] }
  const chunkSize = 1024 * 1024
  const buf = Buffer.allocUnsafe(chunkSize)
  const decoder = new TextDecoder('utf-8')
  const fd = openSync(filePath, 'r')
  let carry = ''

  try {
    while (true) {
      const bytesRead = readSync(fd, buf, 0, chunkSize, null)
      if (bytesRead <= 0)
        break
      const text = carry + decoder.decode(buf.subarray(0, bytesRead), { stream: true })
      const lastOpen = text.lastIndexOf('<Record')
      if (lastOpen === -1) {
        // Keep a tiny tail in case `<Record` straddles the chunk boundary.
        carry = text.slice(-16)
        continue
      }
      // Keep everything from the last `<Record` onward in `carry` unless it is
      // already complete (`/>` or `</Record>`), avoiding split-record misses.
      const tail = text.slice(lastOpen)
      const tailDone = tail.includes('</Record>') || /<Record\s[^>]*\/>/.test(tail)
      if (tailDone) {
        collectSamplesFromChunk(text, out)
        carry = ''
      }
      else {
        if (lastOpen > 0)
          collectSamplesFromChunk(text.slice(0, lastOpen), out)
        // Guard against pathological unclosed tags bloating memory.
        carry = tail.length > 2 * 1024 * 1024 ? tail.slice(-16) : tail
      }
    }
    const finalTail = carry + decoder.decode()
    if (finalTail)
      collectSamplesFromChunk(finalTail, out)
  }
  finally {
    closeSync(fd)
  }

  return out
}

/** Glucose, insulin and carbs from an Apple Health export: a `GlucoseDriver` over export.xml. */
export class AppleHealthGlucoseDriver implements GlucoseDriver {
  readonly name: string = 'Apple Health'
  readonly type: 'apple_health' = 'apple_health'
  private parsed: ReturnType<typeof fromPhoneSamples> | null = null

  /** A path to export.xml, or its contents as `{ xml }`. */
  constructor(private input: string | { xml: string }) {}

  private all(): ReturnType<typeof fromPhoneSamples> {
    if (!this.parsed) {
      const samples = typeof this.input === 'string'
        ? appleExportGlucoseSamplesFromFile(this.input)
        : appleExportGlucoseSamples(this.input.xml)
      this.parsed = fromPhoneSamples(samples, 'apple_health', { includeOwnApp: true })
    }
    return this.parsed
  }

  async getGlucose(range: GlucoseRange): Promise<GlucoseReading[]> {
    const ms = rangeMs(range)
    return this.all().readings.filter(r => inRange(r.timestamp, ms))
  }

  async getInsulin(range: GlucoseRange): Promise<InsulinDose[]> {
    const ms = rangeMs(range)
    return this.all().doses.filter(d => inRange(d.timestamp, ms))
  }

  async getCarbs(range: GlucoseRange): Promise<CarbEntry[]> {
    const ms = rangeMs(range)
    return this.all().carbs.filter(c => inRange(c.timestamp, ms))
  }

  /** An export holds what was delivered, not the pump's state. */
  async getPumpStatus(): Promise<PumpStatus | null> {
    return null
  }
}

export function createAppleHealthGlucoseDriver(input: string | { xml: string }): AppleHealthGlucoseDriver {
  return new AppleHealthGlucoseDriver(input)
}
