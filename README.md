# svandecappelle.github.io

Personal website and CV of Steeve Vandecappelle, published at
<https://svandecappelle.github.io>.

Built with [Nuxt 4](https://nuxt.com), [Nuxt Content](https://content.nuxt.com)
and [Tailwind CSS 4](https://tailwindcss.com), generated as a fully static site.

## Requirements

Node.js **24 LTS** (see `.nvmrc`; Nuxt 4 requires `^22.22.3 || >=24.15.0`).

## Commands

```bash
npm install        # install dependencies
npm run dev        # dev server with hot reload on http://localhost:3000
npm run preview    # build the static site and serve it exactly as GitHub Pages will
npm run lint       # prettier check (lintfix to format)
```

`npm run preview` runs `nuxt generate` and serves `.output/public` on
<http://localhost:3000>. Use `npm run preview:serve` to serve an existing build
without regenerating it.

## Editing content

All text lives in [`content/`](content):

| File                            | What it drives                                                                       |
| ------------------------------- | ------------------------------------------------------------------------------------ |
| `cv/introduce.md`               | Home page hero (`title` = role, body = tagline)                                      |
| `cv/tags.yml`                   | Keyword chips (`icon` = Font Awesome brand icon name)                                |
| `cv/stack.yml`                  | Years-per-technology chart (`technologies` to show)                                  |
| `cv/jobs.yml`, `cv/studies.yml` | Timelines (`content` is markdown; jobs also have `company`, `start`, `end`, `stack`) |
| `projects/*.md`                 | Project cards (`url`, `tags`, `index` for ordering)                                  |

Home sections are ordered by their `index` frontmatter. Years per technology
are computed from each job's `start` / `end` (`YYYY-MM`, no `end` = current
job) and `stack`, at build time. A new brand icon in
`tags.yml` must also be registered in `app/plugins/fontawesome.ts`.

### Finding projects to showcase

```bash
npm run projects:recent                 # repos pushed in the last 180 days
npm run projects:recent -- --days 30    # custom window
npm run projects:recent -- --write      # create content/projects/<repo>.md stubs
```

Lists your GitHub repositories with recent pushes (forks and archived repos are
skipped unless `--forks` / `--archived`) and shows which ones already have a
card on the site. `--write` creates a stub for each missing one (title, URL,
language/topics as tags, GitHub description) without overwriting existing files.
`--json` prints machine-readable output. Set `GITHUB_TOKEN` to lift the
unauthenticated limit of 60 API requests per hour.

## Deployment

`.github/workflows/deploy-ghpages.yml` generates the site and publishes
`.output/public` to the `gh-pages` branch, which GitHub Pages serves. It runs:

- on every push to `master`,
- **every day at 05:17 UTC**, to refresh the GitHub data baked into the pages,
- on demand (_Actions → deploy-ghpages → Run workflow_).

Pull requests run lint + a full generate in `ci.yml`.

### GitHub activity snapshot

The contribution heatmap, the "Activité GitHub" panel and the star counts on
project cards are fetched from GitHub **at build time** (`app/composables/useGithubSnapshot.ts`)
and embedded in the generated pages, so visitors never hit the API rate limit.
The daily scheduled deploy keeps the snapshot fresh; the panel shows its date.
The heatmap is parsed from the public page
`https://github.com/users/<login>/contributions` (the REST API has no
contribution calendar), so a change in that page's markup would make strict
builds fail rather than publish an empty heatmap.

Build-time environment variables:

| Variable             | Effect                                                                                                                                                                |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NUXT_GITHUB_TOKEN`  | Authenticated API calls (the workflow passes `GITHUB_TOKEN`)                                                                                                          |
| `NUXT_GITHUB_STRICT` | `true` fails the build if GitHub is unreachable, so the deploy is skipped and the previous snapshot stays online. Without it, the build succeeds with an empty panel. |

GitHub disables scheduled workflows after 60 days without activity in the
repository; re-enable it from the Actions tab if that happens.
