import type {
  HealthMetric,
  HealthDriver,
  DateRangeOptions,
  SleepSession,
  DailySleepSummary,
  DailyActivity,
  Workout,
  DailyReadiness,
  HeartRateSample,
  HRVSample,
  DailySpO2,
  DailyStress,
  BodyTemperature,
  VO2MaxReading,
  BodyComposition,
  WeightMeasurement,
  PersonalInfo,
  RenphoMeasurement,
  RenphoAuthResponse,
} from '../types'

const RENPHO_API_BASE = 'https://renpho.qnclouds.com/api'

export class RenphoDriver implements HealthDriver {
  readonly name = 'Renpho'
  readonly type: 'renpho' = 'renpho'
  readonly supportedMetrics: ReadonlySet<HealthMetric> = new Set<HealthMetric>([
    'bodyComposition', 'weightMeasurements', 'personalInfo',
  ])

  private email: string
  private password: string
  private sessionKey: string | null
  private baseUrl: string

  constructor(config: {
    email: string
    password: string
    accessToken?: string
    baseUrl?: string
  }) {
    this.email = config.email
    this.password = config.password
    this.sessionKey = config.accessToken ?? null
    this.baseUrl = config.baseUrl ?? RENPHO_API_BASE
  }

  isAuthenticated(): boolean {
    return this.sessionKey !== null
  }

  // ===========================================================================
  // Private API helpers
  // ===========================================================================

  private async authenticate(): Promise<void> {
    if (this.sessionKey) return

    const response = await fetch(`${this.baseUrl}/v3/users/sign_in.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(15_000),
      body: JSON.stringify({
        email: this.email,
        password: this.password,
        terminal_user_session_key: '',
      }),
    })

    if (!response.ok) {
      const text = await response.text()
      throw new Error(`Renpho auth error ${response.status}: ${text}`)
    }

    const data = await response.json() as RenphoAuthResponse

    if (data.status_code !== '20000') {
      throw new Error(`Renpho auth failed: ${data.status_code}`)
    }

    this.sessionKey = data.terminal_user_session_key

    // Clear plaintext credentials once we have a session key
    this.email = ''
    this.password = ''
  }

  private async request<T>(endpoint: string, params?: Record<string, string | number>): Promise<T> {
    await this.authenticate()

    const url = new URL(`${this.baseUrl}${endpoint}`)
    url.searchParams.set('terminal_user_session_key', this.sessionKey!)

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined) {
          url.searchParams.set(key, String(value))
        }
      }
    }

    const response = await fetch(url.toString(), {
      headers: {
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(15_000),
    })

    if (!response.ok) {
      const text = await response.text()
      throw new Error(`Renpho API error ${response.status}: ${text}`)
    }

    const data = await response.json() as T & { status_code?: string, error?: string, message?: string }
    if (data && typeof data === 'object' && data.status_code !== undefined && String(data.status_code) !== '20000') {
      const code = String(data.status_code)
      if (code === '10101' || code === '10102' || code === '10104' || code === '10002') {
        this.sessionKey = null
      }
      throw new Error(`Renpho API failed with status_code ${code}: ${data.message ?? data.error ?? 'session or request error'}`)
    }

    return data
  }

  // ===========================================================================
  // Body Composition (primary feature for scales)
  // ===========================================================================

  async getBodyComposition(options?: DateRangeOptions): Promise<BodyComposition[]> {
    const baseParams: Record<string, string | number> = {}

    if (options?.startDate) {
      baseParams.date_from = options.startDate
    }
    if (options?.endDate) {
      baseParams.date_to = options.endDate
    }

    const allMeasurements: RenphoMeasurement[] = []
    const seenIds = new Set<string | number>()
    let cursor: number | undefined
    const maxPages = 20

    for (let page = 0; page < maxPages; page++) {
      const params = cursor !== undefined ? { ...baseParams, last_at: cursor } : baseParams
      const data = await this.request<{
        status_code?: string
        last_at?: number
        measurements?: RenphoMeasurement[]
      }>(
        '/v2/measurements/list.json',
        params,
      )

      const batch = Array.isArray(data.measurements) ? data.measurements : []
      let added = 0
      for (const m of batch) {
        const key = m.id ?? m.time_stamp
        if (key !== undefined && seenIds.has(key))
          continue
        if (key !== undefined)
          seenIds.add(key)
        allMeasurements.push(m)
        added++
      }

      const nextCursor = typeof data.last_at === 'number' && Number.isFinite(data.last_at) && data.last_at > 0
        ? data.last_at
        : undefined
      if (batch.length === 0 || added === 0 || nextCursor === undefined || nextCursor === cursor)
        break
      cursor = nextCursor
    }

    const results: BodyComposition[] = []
    for (const m of allMeasurements) {
      const rawTs = Number(m.time_stamp)
      if (!Number.isFinite(rawTs) || rawTs <= 0)
        continue
      const ms = rawTs > 1e12 ? rawTs : rawTs * 1000
      const date = new Date(ms)
      if (Number.isNaN(date.getTime()))
        continue
      const timestamp = date.toISOString()

      results.push({
        id: m.id,
        day: timestamp.slice(0, 10),
        timestamp,
        weight: m.weight,
        bmi: m.bmi,
        bodyFatPercentage: m.bodyfat,
        muscleMass: m.muscle,
        boneMass: m.bone,
        waterPercentage: m.water,
        visceralFat: m.vfal,
        basalMetabolicRate: m.bmr,
        proteinPercentage: m.protein,
        subcutaneousFat: m.subfat,
        skeletalMuscle: m.skeletal_muscle,
        source: 'renpho' as const,
      })
    }
    return results
  }

  async getWeightMeasurements(options?: DateRangeOptions): Promise<WeightMeasurement[]> {
    const compositions = await this.getBodyComposition(options)

    return compositions.map(c => ({
      id: c.id,
      day: c.day,
      timestamp: c.timestamp,
      weight: c.weight,
      bmi: c.bmi,
      source: 'renpho' as const,
    }))
  }

  // ===========================================================================
  // Personal Info
  // ===========================================================================

  async getPersonalInfo(): Promise<PersonalInfo | null> {
    const data = await this.request<{
      status_code: string
      email?: string
      height?: number
      birthday?: string
      sex?: number
    }>('/v2/users/profile.json')

    return {
      email: data.email,
      height: data.height,
      biologicalSex: data.sex === 1 ? 'male' : data.sex === 2 ? 'female' : undefined,
    }
  }

  // ===========================================================================
  // Unsupported methods (scales don't track these)
  // ===========================================================================

  async getSleep(): Promise<SleepSession[]> { return [] }
  async getDailySleep(): Promise<DailySleepSummary[]> { return [] }
  async getDailyActivity(): Promise<DailyActivity[]> { return [] }
  async getWorkouts(): Promise<Workout[]> { return [] }
  async getReadiness(): Promise<DailyReadiness[]> { return [] }
  async getHeartRate(): Promise<HeartRateSample[]> { return [] }
  async getHRV(): Promise<HRVSample[]> { return [] }
  async getSpO2(): Promise<DailySpO2[]> { return [] }
  async getStress(): Promise<DailyStress[]> { return [] }
  async getBodyTemperature(): Promise<BodyTemperature[]> { return [] }
  async getVO2Max(): Promise<VO2MaxReading[]> { return [] }
}

export function createRenphoDriver(config: {
  email: string
  password: string
  accessToken?: string
  baseUrl?: string
}): RenphoDriver {
  return new RenphoDriver(config)
}
