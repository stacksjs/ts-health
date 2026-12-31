import { describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { appleExportGlucoseSamples, appleExportGlucoseSamplesFromFile } from '../src/glucose/apple-health-export'
import { RenphoDriver } from '../src/drivers/renpho'

describe('ts-health Wave-3 hardening', () => {
  test('skips empty glucose value attributes instead of emitting 0 mg/dL and decodes XML entities', () => {
    const xml = `
      <HealthData>
        <Record type="HKQuantityTypeIdentifierBloodGlucose" sourceName="Dexcom&apos;s App" unit="mg/dL" startDate="2026-10-14 08:00:00 -0700" endDate="2026-10-14 08:00:00 -0700" value="" />
        <Record type="HKQuantityTypeIdentifierBloodGlucose" sourceName="Dexcom&apos;s App" device="&lt;&lt;HKDevice: 0x1, name:Dexcom G7&gt;&gt;" unit="mg/dL" startDate="2026-10-14 08:05:00 -0700" endDate="2026-10-14 08:05:00 -0700" value="104" />
      </HealthData>
    `
    const samples = appleExportGlucoseSamples(xml)
    expect(samples.glucose).toHaveLength(1)
    expect(samples.glucose[0]!.value).toBe(104)
    expect(samples.glucose[0]!.sourceName).toBe("Dexcom's App")
    expect(samples.glucose[0]!.deviceName).toBe('Dexcom G7')
  })

  test('streams export.xml from disk cleanly', () => {
    const dir = mkdtempSync(join(tmpdir(), 'apple-health-stream-'))
    const file = join(dir, 'export.xml')
    try {
      const xml = '<HealthData>' + '<Record type="HKQuantityTypeIdentifierBloodGlucose" sourceName="CGM" unit="mg/dL" startDate="2026-10-14 08:05:00 -0700" endDate="2026-10-14 08:05:00 -0700" value="112" />' + '</HealthData>'
      writeFileSync(file, xml, 'utf8')
      const samples = appleExportGlucoseSamplesFromFile(file)
      expect(samples.glucose).toHaveLength(1)
      expect(samples.glucose[0]!.value).toBe(112)
    }
    finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test('Renpho throws on non-20000 status_code and clears expired sessionKey', async () => {
    const originalFetch = globalThis.fetch
    globalThis.fetch = (async () => new Response(JSON.stringify({ status_code: '10101', message: 'session expired' }), { status: 200 })) as unknown as typeof fetch
    try {
      const driver = new RenphoDriver({ email: 'a@b.com', password: 'x', accessToken: 'tok' })
      expect(driver.isAuthenticated()).toBe(true)
      await expect(driver.getBodyComposition()).rejects.toThrow(/10101/)
      expect(driver.isAuthenticated()).toBe(false)
    }
    finally {
      globalThis.fetch = originalFetch
    }
  })
})
