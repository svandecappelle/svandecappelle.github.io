export interface RepoActivity {
  repo: string
  pushes: number
  prs: number
  first: string
  last: string
}

export interface RepoInfo {
  name: string
  stars: number
  language: string | null
}

export interface GithubSnapshot {
  fetchedAt: string | null
  activity: RepoActivity[]
  repos: RepoInfo[]
  calendar: ContributionCalendar
}

const empty = (): GithubSnapshot => ({
  fetchedAt: null,
  activity: [],
  repos: [],
  calendar: { total: 0, days: [] },
})

interface GhEvent {
  type: string
  created_at: string
  repo: { name: string }
}

interface GhRepo {
  name: string
  stargazers_count: number
  language: string | null
}

/** Group public events by repository, most recently active first. */
function summarize(events: GhEvent[], limit = 6): RepoActivity[] {
  const byRepo = new Map<string, RepoActivity>()
  for (const e of events) {
    if (e.type !== 'PushEvent' && e.type !== 'PullRequestEvent') continue
    const entry = byRepo.get(e.repo.name) ?? {
      repo: e.repo.name,
      pushes: 0,
      prs: 0,
      first: e.created_at,
      last: e.created_at,
    }
    if (e.type === 'PushEvent') entry.pushes++
    else entry.prs++
    // ISO 8601 UTC timestamps compare correctly as strings
    if (e.created_at < entry.first) entry.first = e.created_at
    if (e.created_at > entry.last) entry.last = e.created_at
    byRepo.set(e.repo.name, entry)
  }
  return [...byRepo.values()]
    .sort((a, b) => b.last.localeCompare(a.last))
    .slice(0, limit)
}

/**
 * GitHub activity and repository stats, fetched once at build time and
 * embedded in the generated pages. The deploy workflow rebuilds the site on
 * a schedule to keep this snapshot fresh; visitors never call the API.
 */
export async function useGithubSnapshot() {
  const { site } = useAppConfig()
  // Private runtime config: only defined on the server (i.e. while prerendering).
  const config = useRuntimeConfig()

  const result = await useAsyncData<GithubSnapshot>(
    'github-snapshot',
    async () => {
      const headers: Record<string, string> = {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      }
      if (config.githubToken) {
        headers.Authorization = `Bearer ${config.githubToken}`
      }
      const api = 'https://api.github.com'
      try {
        const [events, repos, calendarHtml] = await Promise.all([
          $fetch<GhEvent[]>(
            `${api}/users/${site.githubUser}/events/public?per_page=100`,
            { headers },
          ),
          $fetch<GhRepo[]>(
            `${api}/users/${site.githubUser}/repos?type=owner&per_page=100`,
            { headers },
          ),
          // Contribution calendar: public HTML page, not part of the REST API
          $fetch<string>(
            `https://github.com/users/${site.githubUser}/contributions`,
            { responseType: 'text' },
          ),
        ])
        const calendar = parseContributions(calendarHtml)
        if (!calendar.days.length) {
          throw new Error('contribution calendar: no days found in the page')
        }
        return {
          fetchedAt: new Date().toISOString(),
          activity: summarize(events),
          repos: repos.map((r) => ({
            name: r.name,
            stars: r.stargazers_count,
            language: r.language,
          })),
          calendar,
        }
      } catch (error) {
        // In strict mode (deploy workflow) let the error surface: see below.
        if (config.githubStrict) throw error
        console.warn('[github] snapshot unavailable:', String(error))
        return empty()
      }
    },
    { default: empty },
  )

  // useAsyncData stores handler errors instead of throwing them. Re-throw so
  // the page prerenders as a 502 and `nuxt generate` fails: the workflow then
  // stops before publishing, and the previous good snapshot stays online.
  if (import.meta.server && result.error.value) {
    throw createError({
      statusCode: 502,
      statusMessage: `GitHub API unavailable: ${result.error.value.message}`,
    })
  }

  return result
}
