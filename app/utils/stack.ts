export interface StackJob {
  company?: string
  start?: string
  end?: string
  stack?: string[]
}

export interface TechSegment {
  company: string
  months: number
  colorIndex: number
}

export interface TechYears {
  name: string
  months: number
  segments: TechSegment[]
}

/** Months between two 'YYYY-MM' dates; a missing end means "until `now`". */
export function jobMonths(job: StackJob, now: Date): number {
  if (!job.start) return 0
  const [sy, sm] = job.start.split('-').map(Number)
  const [ey, em] = job.end
    ? job.end.split('-').map(Number)
    : [now.getUTCFullYear(), now.getUTCMonth() + 1]
  return Math.max(0, (ey! - sy!) * 12 + (em! - sm!))
}

/**
 * Total experience per technology, split by employer, sorted by duration.
 * Matching is case-insensitive. Jobs keep their timeline order, which gives
 * each employer a stable colour index.
 */
export function yearsPerTechnology(
  jobs: StackJob[],
  technologies: string[],
  now: Date,
): TechYears[] {
  return technologies
    .map((name) => {
      const key = name.toLowerCase()
      const segments = jobs
        .map((job, colorIndex) => ({ job, colorIndex }))
        .filter(({ job }) =>
          (job.stack ?? []).some((t) => t.toLowerCase() === key),
        )
        .map(({ job, colorIndex }) => ({
          company: job.company ?? '',
          months: jobMonths(job, now),
          colorIndex,
        }))
      const months = segments.reduce((sum, s) => sum + s.months, 0)
      return { name, months, segments }
    })
    .filter((t) => t.months > 0)
    .sort((a, b) => b.months - a.months || a.name.localeCompare(b.name))
}

const MONTHS = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
]

/** '2023-04' → 'Avril 2023' */
export function formatMonth(ym: string): string {
  const [y, m] = ym.split('-').map(Number)
  return `${MONTHS[(m ?? 1) - 1]} ${y}`
}

/** "2 ans 7 mois", "1 an", "5 mois" — exact, for role durations */
export function formatDurationExact(months: number): string {
  const y = Math.floor(months / 12)
  const m = months % 12
  const parts = []
  if (y) parts.push(`${y} an${y > 1 ? 's' : ''}`)
  if (m || !y) parts.push(`${m} mois`)
  return parts.join(' ')
}

export interface RoleStep {
  title: string
  from: string
  to: string | null
  months: number
  current: boolean
  content?: string
}

/**
 * Roles listed most recent first: each one ends when the next newer role
 * starts; the newest ends with the job itself (or is current).
 */
export function roleSteps(
  roles: { title: string; start: string; content?: string }[],
  jobEnd: string | undefined,
  now: Date,
): RoleStep[] {
  return roles.map((role, i) => {
    const to = i === 0 ? (jobEnd ?? null) : roles[i - 1]!.start
    return {
      title: role.title,
      from: role.start,
      to,
      months: jobMonths({ start: role.start, end: to ?? undefined }, now),
      current: i === 0 && !jobEnd,
      content: role.content,
    }
  })
}

/** "17 ans", "1 an", "8 mois" */
export function formatDuration(months: number): string {
  if (months < 12) return `${months} mois`
  const years = Math.round(months / 12)
  return `${years} an${years > 1 ? 's' : ''}`
}
