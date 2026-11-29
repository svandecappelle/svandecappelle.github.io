<script setup lang="ts">
import type { RepoActivity } from '~/composables/useGithubSnapshot'

const props = defineProps<{
  user: string
  activity: RepoActivity[]
  fetchedAt: string | null
}>()

// Fixed time zone so server-rendered and hydrated dates always match.
const timeZone = 'Europe/Paris'

const day = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    timeZone,
  })

function range(a: RepoActivity) {
  const from = day(a.first)
  const to = day(a.last)
  return from === to ? to : `${from} → ${to}`
}

const updated = computed(() =>
  props.fetchedAt
    ? new Date(props.fetchedAt).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone,
      })
    : null,
)

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`
</script>

<template>
  <div class="card p-6">
    <div class="mb-5 flex items-center justify-between">
      <h2 class="text-sm font-semibold">Activité GitHub</h2>
      <span class="relative flex size-2.5" aria-hidden="true">
        <span
          class="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60"
        />
        <span class="relative inline-flex size-2.5 rounded-full bg-accent" />
      </span>
    </div>

    <p v-if="!fetchedAt" class="text-sm text-muted">
      L'activité n'a pas pu être récupérée lors de la dernière génération du
      site.
    </p>

    <p v-else-if="!activity.length" class="text-sm text-muted">
      Pas d'activité publique récente.
    </p>

    <ol v-else class="relative space-y-5 border-l border-line pl-5">
      <li v-for="a in activity" :key="a.repo" class="relative">
        <span
          class="absolute top-1.5 -left-[25px] size-2 rounded-full bg-accent-2"
          aria-hidden="true"
        />
        <a
          :href="`https://github.com/${a.repo}`"
          target="_blank"
          rel="noopener"
          class="block truncate font-mono text-sm hover:text-accent"
          >{{ a.repo.split('/')[1] }}</a
        >
        <p class="mt-1 flex flex-wrap gap-x-3 text-xs text-muted">
          <span v-if="a.pushes">
            <FontAwesomeIcon icon="code-commit" class="mr-1" />{{
              plural(a.pushes, 'push')
            }}
          </span>
          <span v-if="a.prs">
            <FontAwesomeIcon icon="code-pull-request" class="mr-1" />{{
              plural(a.prs, 'PR')
            }}
          </span>
          <span>{{ range(a) }}</span>
        </p>
      </li>
    </ol>

    <div
      class="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-muted"
    >
      <a
        :href="`https://github.com/${user}`"
        target="_blank"
        rel="noopener"
        class="inline-flex items-center gap-2 hover:text-fg"
      >
        Tout voir sur GitHub
        <FontAwesomeIcon icon="arrow-right" />
      </a>
      <span v-if="updated" class="font-mono">màj {{ updated }}</span>
    </div>
  </div>
</template>
