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
  WhoopCycle,
  WhoopRecovery,
  WhoopSleep,
  WhoopWorkout,
  WhoopBodyMeasurement,
} from '../types'

const WHOOP_API_BASE = 'https://api.prod.whoop.com/developer'

const WHOOP_SPORT_NAMES: Readonly<Record<number, string>> = {
  [-1]: 'activity',
  0: 'running',
  1: 'cycling',
  16: 'baseball',
  17: 'basketball',
  18: 'rowing',
  22: 'golf',
  24: 'ice_hockey',
  25: 'lacrosse',
  27: 'rugby',
  28: 'sailing',
  29: 'skiing',
  30: 'soccer',
  31: 'softball',
  32: 'squash',
  33: 'swimming',
  34: 'tennis',
  35: 'track_and_field',
  36: 'volleyball',
  39: 'boxing',
  42: 'dance',
  43: 'pilates',
  44: 'yoga',
  45: 'weightlifting',
  47: 'cross_country_skiing',
  48: 'functional_fitness',
  49: 'duathlon',
  51: 'gymnastics',
  52: 'hiking',
  55: 'kayaking',
  56: 'martial_arts',
  57: 'mountain_biking',
  59: 'powerlifting',
  60: 'rock_climbing',
  61: 'paddleboarding',
  62: 'triathlon',
  63: 'walking',
  64: 'surfing',
  65: 'elliptical',
  66: 'stairmaster',
  70: 'meditation',
  71: 'other',
  73: 'diving',
  82: 'ultimate',
  83: 'climber',
  84: 'jumping_rope',
  85: 'australian_football',
  86: 'skateboarding',
  87: 'coaching',
  88: 'ice_bath',
  89: 'commuting',
  90: 'gaming',
  91: 'snowboarding',
  92: 'motocross',
  93: 'caddying',
  94: 'obstacle_course_racing',
  95: 'motor_racing',
  96: 'hiit',
  97: 'spin',
  98: 'jiu_jitsu',
  99: 'manual_labor',
  100: 'cricket',
  101: 'pickleball',
  102: 'inline_skating',
  103: 'box_fitness',
  104: 'spikeball',
  105: 'wheelchair_pushing',
  106: 'paddle_tennis',
  107: 'barre',
  108: 'stage_performance',
  109: 'high_stress_work',
  110: 'parkour',
  111: 'gaelic_football',
  112: 'hurling_camogie',
  113: 'circus_arts',
  121: 'massage_therapy',
  123: 'strength_trainer',
  125: 'watching_sports',
  126: 'assault_bike',
  127: 'kickboxing',
  128: 'stretching',
  230: 'table_tennis',
  231: 'badminton',
  232: 'netball',
  233: 'sauna',
  234: 'disc_golf',
  235: 'yard_work',
  236: 'air_compression',
  237: 'percussive_massage',
  238: 'paintball',
  239: 'ice_skating',
  240: 'handball',
}

/**
 * The wearer's calendar day at an instant, from the offset WHOOP records
 * with each sleep and workout ("-08:00"). WHOOP's times are UTC, so their
 * first ten characters are the UTC day: a 6pm run in California was dated
 * the next day, and a night in Tokyo the day before the morning it ended.
 * The UTC day only when there is no offset to go by.
 */
export function whoopLocalDay(instant: string, offset?: string | null): string {
  const ms = Date.parse(instant)
  const text = String(offset ?? '').trim()
  const match = /^([+-])(\d{2}):?(\d{2})$/.exec(text)
  if (!Number.isFinite(ms) || (!match && text !== 'Z'))
    return instant.slice(0, 10)
  const minutes = match ? (Number(match[2]) * 60 + Number(match[3])) * (match[1] === '-' ? -1 : 1) : 0
  return new Date(ms + minutes * 60_000).toISOString().slice(0, 10)
}

interface WhoopListResponse<T> {
  records: T[]
  next_token: string | null
}

export class WhoopDriver implements HealthDriver {
  readonly name = 'WHOOP'
  readonly type: 'whoop' = 'whoop'
  readonly supportedMetrics: ReadonlySet<HealthMetric> = new Set<HealthMetric>([
    'sleep', 'dailySleep', 'dailyActivity', 'workouts', 'readiness',
    'hrv', 'spo2', 'stress', 'bodyTemperature', 'personalInfo',
  ])

  private accessToken: string
  private baseUrl: string
  /** Repeated views of one sync share immutable provider snapshots for 30 seconds. */
  private responses = new Map<string, { at: number, value: unknown }>()

  constructor(accessToken: string, baseUrl?: string) {
    this.accessToken = accessToken
    this.baseUrl = baseUrl ?? WHOOP_API_BASE
  }

  isAuthenticated(): boolean {
    return this.accessToken.length > 0
  }

  private async request<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${this.baseUrl}${endpoint}`)

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined) {
          url.searchParams.set(key, value)
        }
      }
    }

    const cached = this.responses.get(url.href)
    if (cached && Date.now() - cached.at < 30_000) return structuredClone(cached.value) as T

    const response = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
      },
      redirect: 'error',
      signal: AbortSignal.timeout(20_000),
    })

    if (!response.ok) {
      const body = await response.text()
      const err = new Error(`WHOOP API error ${response.status}: ${body}`)
      const retry = response.headers.get('retry-after')
      if (response.status === 429 && retry) {
        const secs = Number(retry)
        if (Number.isFinite(secs) && secs >= 0) (err as any).retryAfterSeconds = Math.round(secs)
      }
      throw err
    }

    const value = await response.json()
    this.responses.set(url.href, { at: Date.now(), value })
    if (this.responses.size > 32) this.responses.delete(this.responses.keys().next().value!)
    return structuredClone(value) as T
  }

  private async fetchAllPages<T>(endpoint: string, params?: Record<string, string>): Promise<T[]> {
    const allData: T[] = []
    let nextToken: string | null = null
    const seen = new Set<string>()

    do {
      const queryParams = { ...params }
      if (nextToken) {
        queryParams.nextToken = nextToken
      }

      const response = await this.request<WhoopListResponse<T>>(endpoint, queryParams)
      allData.push(...response.records)
      nextToken = response.next_token
      if (nextToken && seen.has(nextToken)) throw new Error('WHOOP repeated a pagination token')
      if (nextToken) seen.add(nextToken)
    } while (nextToken)

    return allData
  }

  private buildDateParams(options?: DateRangeOptions): Record<string, string> {
    const params: Record<string, string> = {}
    if (options?.startDate) params.start = `${options.startDate}T00:00:00.000Z`
    if (options?.endDate) params.end = `${options.endDate}T23:59:59.999Z`
    return params
  }

  // ===========================================================================
  // Sleep
  // ===========================================================================

  async getSleep(options?: DateRangeOptions): Promise<SleepSession[]> {
    const params = this.buildDateParams(options)
    const raw = await this.fetchAllPages<WhoopSleep>('/v2/activity/sleep', params)

    return raw.map(s => this.mapSleepSession(s))
  }

  async getDailySleep(options?: DateRangeOptions): Promise<DailySleepSummary[]> {
    const sleepSessions = await this.getSleep(options)

    return sleepSessions.map(s => ({
      day: s.day,
      score: s.efficiency,
      contributors: {
        efficiency: s.efficiency,
        deepSleep: s.deepSleepDuration > 0 ? Math.min(100, Math.round((s.deepSleepDuration / s.totalSleepDuration) * 200)) : undefined,
        remSleep: s.remSleepDuration > 0 ? Math.min(100, Math.round((s.remSleepDuration / s.totalSleepDuration) * 200)) : undefined,
      },
      source: 'whoop' as const,
    }))
  }

  // ===========================================================================
  // Activity (Cycles / Strain)
  // ===========================================================================

  async getDailyActivity(options?: DateRangeOptions): Promise<DailyActivity[]> {
    const params = this.buildDateParams(options)
    const raw = await this.fetchAllPages<WhoopCycle>('/v2/cycle', params)

    return raw
      .filter(c => c.score !== null)
      .map(c => ({
        day: whoopLocalDay(c.start, c.timezone_offset),
        score: Math.round((c.score!.strain / 21) * 100),
        strain: c.score!.strain,
        kilojoules: c.score!.kilojoule,
        averageHeartRate: c.score!.average_heart_rate,
        maxHeartRate: c.score!.max_heart_rate,
        activeCalories: Math.round(c.score!.kilojoule * 0.239),
        totalCalories: Math.round(c.score!.kilojoule * 0.239),
        contributors: {},
        timestamp: c.start,
        source: 'whoop' as const,
      }))
  }

  // ===========================================================================
  // Workouts
  // ===========================================================================

  async getWorkouts(options?: DateRangeOptions): Promise<Workout[]> {
    const params = this.buildDateParams(options)
    const raw = await this.fetchAllPages<WhoopWorkout>('/v2/activity/workout', params)

    return raw.map((w) => {
      const sportName = (w as unknown as { sport_name?: string }).sport_name
      const activity = (typeof sportName === 'string' && sportName.trim())
        ? sportName.trim()
        : WHOOP_SPORT_NAMES[w.sport_id] ?? `sport_${w.sport_id}`
      return {
        // Retain the old stable identity where WHOOP supplies the migration id.
        id: String(w.activity_v1_id ?? w.id),
        activity,
        day: whoopLocalDay(w.start, w.timezone_offset),
        startDatetime: w.start,
        endDatetime: w.end,
        calories: w.score ? Math.round(w.score.kilojoule * 0.239) : undefined,
        distance: w.score?.distance_meter ?? undefined,
        averageHeartRate: w.score?.average_heart_rate,
        maxHeartRate: w.score?.max_heart_rate,
        source: 'whoop' as const,
        details: w as unknown as Record<string, unknown>,
      }
    })
  }

  // ===========================================================================
  // Readiness (Recovery)
  // ===========================================================================

  /**
   * Recoveries with the day each belongs to: the morning of the sleep it
   * scores. A recovery carries no offset of its own, and its UTC creation
   * time put a Tokyo morning's recovery on the day before.
   */
  private async recoveries(options?: DateRangeOptions): Promise<Array<WhoopRecovery & { day: string }>> {
    const params = this.buildDateParams(options)
    const raw = await this.fetchAllPages<WhoopRecovery>('/v2/recovery', params)
    if (!raw.length) return []
    // From a day earlier: the night a range's first recovery scores began the evening before.
    const sleepParams = this.buildDateParams(options?.startDate ? { ...options, startDate: new Date(Date.parse(`${options.startDate}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10) } : options)
    // Best effort: without the sleeps (no sleep scope granted) a recovery keeps its UTC day.
    const sleeps = await this.fetchAllPages<WhoopSleep>('/v2/activity/sleep', sleepParams).catch(() => [] as WhoopSleep[])
    const days = new Map(sleeps.filter(sleep => typeof (sleep.end || sleep.start) === 'string').map(sleep => [String(sleep.id), whoopLocalDay(sleep.end || sleep.start, sleep.timezone_offset)]))
    return raw.map(r => ({ ...r, day: days.get(String(r.sleep_id)) ?? r.created_at.slice(0, 10) }))
  }

  async getReadiness(options?: DateRangeOptions): Promise<DailyReadiness[]> {
    const raw = await this.recoveries(options)

    return raw
      .filter(r => r.score !== null)
      .map(r => ({
        day: r.day,
        score: r.score!.recovery_score,
        contributors: {
          restingHeartRate: r.score!.resting_heart_rate,
          hrvBalance: Math.round(r.score!.hrv_rmssd_milli),
        },
        timestamp: r.created_at,
        source: 'whoop' as const,
      }))
  }

  // ===========================================================================
  // Heart Rate
  // ===========================================================================

  async getHeartRate(_options?: DateRangeOptions): Promise<HeartRateSample[]> {
    // WHOOP doesn't expose raw HR samples via API
    return []
  }

  // ===========================================================================
  // HRV
  // ===========================================================================

  async getHRV(options?: DateRangeOptions): Promise<HRVSample[]> {
    const recoveries = await this.getReadiness(options)

    return recoveries
      .filter(r => r.contributors.hrvBalance !== undefined)
      .map(r => ({
        day: r.day,
        timestamp: r.timestamp ?? `${r.day}T00:00:00Z`,
        hrv: r.contributors.hrvBalance!,
      }))
  }

  // ===========================================================================
  // SpO2
  // ===========================================================================

  async getSpO2(options?: DateRangeOptions): Promise<DailySpO2[]> {
    const raw = await this.recoveries(options)

    return raw
      .filter(r => r.score?.spo2_percentage != null)
      .map(r => ({
        day: r.day,
        averageSpO2: r.score!.spo2_percentage!,
        source: 'whoop' as const,
      }))
  }

  // ===========================================================================
  // Stress (via strain)
  // ===========================================================================

  async getStress(options?: DateRangeOptions): Promise<DailyStress[]> {
    const cycles = await this.fetchAllPages<WhoopCycle>('/v2/cycle', this.buildDateParams(options))
    return cycles.filter(c => c.score != null).map(c => ({
      day: whoopLocalDay(c.start, c.timezone_offset),
      strain: c.score!.strain,
      source: 'whoop' as const,
    }))
  }

  // ===========================================================================
  // Body Temperature
  // ===========================================================================

  async getBodyTemperature(options?: DateRangeOptions): Promise<BodyTemperature[]> {
    const raw = await this.recoveries(options)

    return raw
      .filter(r => r.score?.skin_temp_celsius != null)
      .map(r => ({
        day: r.day,
        celsius: r.score!.skin_temp_celsius!,
        source: 'whoop' as const,
      }))
  }

  // ===========================================================================
  // VO2 Max (not available via WHOOP API)
  // ===========================================================================

  async getVO2Max(_options?: DateRangeOptions): Promise<VO2MaxReading[]> {
    return []
  }

  // ===========================================================================
  // Body Composition (not supported by WHOOP)
  // ===========================================================================

  async getBodyComposition(): Promise<BodyComposition[]> { return [] }
  async getWeightMeasurements(): Promise<WeightMeasurement[]> { return [] }

  // ===========================================================================
  // Personal Info
  // ===========================================================================

  async getPersonalInfo(): Promise<PersonalInfo | null> {
    try {
      const body = await this.request<WhoopBodyMeasurement>('/v2/user/measurement/body')
      return {
        weight: body.weight_kilogram,
        height: body.height_meter,
      }
    }
    catch {
      return null
    }
  }

  // ===========================================================================
  // Mapping helpers
  // ===========================================================================

  private mapSleepSession(raw: WhoopSleep): SleepSession {
    const score = raw.score
    // A night is the morning it ended on, where it was slept, like every
    // other source's (Oura's day, Fitbit's dateOfSleep, Garmin's calendar date).
    const day = whoopLocalDay(raw.end || raw.start, raw.timezone_offset)

    return {
      id: String(raw.activity_v1_id ?? raw.id),
      day,
      bedtimeStart: raw.start,
      bedtimeEnd: raw.end,
      type: raw.nap ? 'nap' : 'long_sleep',
      totalSleepDuration: score ? Math.round(
        (score.stage_summary.total_light_sleep_time_milli
          + score.stage_summary.total_slow_wave_sleep_time_milli
          + score.stage_summary.total_rem_sleep_time_milli) / 1000
      ) : 0,
      deepSleepDuration: score ? Math.round(score.stage_summary.total_slow_wave_sleep_time_milli / 1000) : 0,
      lightSleepDuration: score ? Math.round(score.stage_summary.total_light_sleep_time_milli / 1000) : 0,
      remSleepDuration: score ? Math.round(score.stage_summary.total_rem_sleep_time_milli / 1000) : 0,
      awakeTime: score ? Math.round(score.stage_summary.total_awake_time_milli / 1000) : 0,
      timeInBed: score ? Math.round(score.stage_summary.total_in_bed_time_milli / 1000) : 0,
      latency: undefined,
      efficiency: score?.sleep_efficiency_percentage ?? 0,
      averageBreath: score?.respiratory_rate ?? undefined,
      restlessPeriods: score?.stage_summary.disturbance_count,
      stages: [],
      source: 'whoop' as const,
      processing: score == null,
      score: score?.sleep_performance_percentage ?? undefined,
      details: raw as unknown as Record<string, unknown>,
    }
  }
}

export function createWhoopDriver(accessToken: string, baseUrl?: string): WhoopDriver {
  return new WhoopDriver(accessToken, baseUrl)
}
