#!/usr/bin/env node
// Liste les dépôts GitHub avec de l'activité récente et indique lesquels
// sont déjà présentés dans content/projects/. Avec --write, crée une fiche
// markdown pour chaque dépôt actif qui n'en a pas encore.
//
//   npm run projects:recent                 # 180 derniers jours
//   npm run projects:recent -- --days 30
//   npm run projects:recent -- --write      # crée les fiches manquantes
//
// Variable optionnelle GITHUB_TOKEN pour dépasser la limite de 60 requêtes/h.

import { readdir, readFile, writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'

const PROJECTS_DIR = new URL('../content/projects/', import.meta.url)

const { values: args } = parseArgs({
  options: {
    user: { type: 'string', short: 'u', default: 'svandecappelle' },
    days: { type: 'string', short: 'd', default: '180' },
    forks: { type: 'boolean', default: false },
    archived: { type: 'boolean', default: false },
    write: { type: 'boolean', short: 'w', default: false },
    json: { type: 'boolean', default: false },
    help: { type: 'boolean', short: 'h', default: false },
  },
})

if (args.help) {
  console.log(`Usage: npm run projects:recent -- [options]

  -u, --user <login>   compte GitHub (défaut: svandecappelle)
  -d, --days <n>       fenêtre d'activité en jours (défaut: 180)
      --forks          inclure les forks
      --archived       inclure les dépôts archivés
  -w, --write          créer content/projects/<repo>.md pour les dépôts manquants
      --json           sortie JSON
  -h, --help           cette aide`)
  process.exit(0)
}

const days = Number(args.days)
if (!Number.isFinite(days) || days <= 0) {
  console.error(`--days doit être un nombre positif (reçu: ${args.days})`)
  process.exit(1)
}
const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)

async function github(path) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'recent-projects-script',
  }
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }
  const res = await fetch(`https://api.github.com${path}`, { headers })
  if (!res.ok) {
    const hint =
      res.status === 403 || res.status === 429
        ? ' (limite atteinte ? définissez GITHUB_TOKEN)'
        : ''
    throw new Error(`GitHub ${res.status} sur ${path}${hint}`)
  }
  return res.json()
}

/** Tous les dépôts du compte, du plus récemment poussé au plus ancien. */
async function fetchRepos(user) {
  const repos = []
  for (let page = 1; ; page++) {
    const batch = await github(
      `/users/${user}/repos?type=owner&sort=pushed&direction=desc&per_page=100&page=${page}`,
    )
    repos.push(...batch)
    // Triés par push : dès qu'un dépôt sort de la fenêtre, on peut s'arrêter.
    const last = batch.at(-1)
    if (batch.length < 100 || (last && new Date(last.pushed_at) < since)) break
  }
  return repos
}

/** Fiches existantes : url GitHub → { file, index }. */
async function readExistingProjects() {
  const existing = new Map()
  let maxIndex = -1
  for (const file of await readdir(PROJECTS_DIR)) {
    if (!file.endsWith('.md')) continue
    const text = await readFile(new URL(file, PROJECTS_DIR), 'utf8')
    const url = text.match(/^url:\s*(\S+)/m)?.[1]
    const index = Number(text.match(/^index:\s*(\d+)/m)?.[1] ?? -1)
    maxIndex = Math.max(maxIndex, index)
    if (url) existing.set(normalizeUrl(url), { file, index })
  }
  return { existing, maxIndex }
}

const normalizeUrl = (url) => url.toLowerCase().replace(/\/+$/, '')

function relative(date) {
  const d = Math.round((Date.now() - date.getTime()) / 86_400_000)
  if (d === 0) return "aujourd'hui"
  if (d === 1) return 'hier'
  if (d < 30) return `il y a ${d} j`
  if (d < 365) return `il y a ${Math.round(d / 30)} mois`
  return `il y a ${Math.round(d / 365)} an(s)`
}

function stub(repo, index) {
  const tags = [repo.language, ...(repo.topics ?? []).slice(0, 3)]
    .filter(Boolean)
    .map((t) => (/[,[\]:#]/.test(t) ? JSON.stringify(t) : t))
  const title = repo.name
    .replace(/[-_]+/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase())
  const description = repo.description?.trim() || 'TODO: décrire le projet.'
  return `---
title: ${JSON.stringify(title)}
index: ${index}
url: ${repo.html_url}
tags: [${tags.join(', ')}]
---

${description}
`
}

const [repos, { existing, maxIndex }] = await Promise.all([
  fetchRepos(args.user),
  readExistingProjects(),
])

const active = repos
  .filter((r) => new Date(r.pushed_at) >= since)
  .filter((r) => args.forks || !r.fork)
  .filter((r) => args.archived || !r.archived)
  .map((r) => ({
    repo: r,
    pushedAt: new Date(r.pushed_at),
    page: existing.get(normalizeUrl(r.html_url)),
  }))

if (args.json) {
  console.log(
    JSON.stringify(
      active.map(({ repo, pushedAt, page }) => ({
        name: repo.name,
        url: repo.html_url,
        pushedAt: pushedAt.toISOString(),
        language: repo.language,
        stars: repo.stargazers_count,
        description: repo.description,
        listed: Boolean(page),
        file: page?.file ?? null,
      })),
      null,
      2,
    ),
  )
} else {
  console.log(
    `\n${active.length} dépôt(s) de ${args.user} actif(s) ces ${days} derniers jours\n`,
  )
  if (active.length) {
    console.table(
      active.map(({ repo, pushedAt, page }) => ({
        dépôt: repo.name,
        'dernier push': `${pushedAt.toISOString().slice(0, 10)} (${relative(pushedAt)})`,
        langage: repo.language ?? '—',
        '★': repo.stargazers_count,
        'sur le site': page ? `oui (${page.file})` : 'non',
      })),
    )
  }
}

const missing = active.filter((a) => !a.page)

if (args.write) {
  let index = maxIndex
  for (const { repo } of missing) {
    const file = `${repo.name.toLowerCase()}.md`
    await writeFile(new URL(file, PROJECTS_DIR), stub(repo, ++index), {
      flag: 'wx', // ne jamais écraser une fiche existante
    }).then(
      () => console.log(`+ content/projects/${file}`),
      (err) =>
        err.code === 'EEXIST'
          ? console.log(`= content/projects/${file} existe déjà, ignoré`)
          : Promise.reject(err),
    )
  }
  if (!missing.length) console.log('Tous les dépôts actifs ont déjà une fiche.')
} else if (missing.length && !args.json) {
  console.log(
    `\n${missing.length} dépôt(s) actif(s) absent(s) du site. ` +
      'Relancez avec --write pour créer leurs fiches dans content/projects/.',
  )
}
