export interface ContributionDay {
  /** 'YYYY-MM-DD' */
  date: string
  count: number
  /** GitHub intensity bucket, 0 (none) to 4 (most) */
  level: number
}

export interface ContributionCalendar {
  total: number
  days: ContributionDay[]
}

/**
 * Parse the public contributions calendar served at
 * https://github.com/users/<login>/contributions (no token required).
 *
 * Each day is a `<td id="contribution-day-component-R-C" data-date data-level>`
 * and its count lives in a `<tool-tip for="…">N contributions on …</tool-tip>`.
 */
export function parseContributions(html: string): ContributionCalendar {
  const cells = new Map<string, { date: string; level: number }>()
  for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const id = tag.match(/\bid="([^"]+)"/)?.[1]
    const date = tag.match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/)?.[1]
    const level = Number(tag.match(/\bdata-level="(\d)"/)?.[1] ?? 0)
    if (id && date) cells.set(id, { date, level })
  }

  const counts = new Map<string, number>()
  for (const m of html.matchAll(
    /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*([^<]*)<\/tool-tip>/g,
  )) {
    const n = m[2]!.match(/^([\d,]+)\s+contributions?/)
    counts.set(m[1]!, n ? Number(n[1]!.replace(/,/g, '')) : 0)
  }

  const days = [...cells.entries()]
    .map(([id, c]) => ({ ...c, count: counts.get(id) ?? 0 }))
    .sort((a, b) => a.date.localeCompare(b.date))

  const headline = html
    .replace(/\s+/g, ' ')
    .match(/([\d,]+) contributions? in the last year/)
  const total = headline
    ? Number(headline[1]!.replace(/,/g, ''))
    : days.reduce((sum, d) => sum + d.count, 0)

  return { total, days }
}
