<script setup lang="ts">
import type { ProjectsCollectionItem } from '@nuxt/content'
import type { RepoInfo } from '~/composables/useGithubSnapshot'

defineProps<{
  project: ProjectsCollectionItem
  info?: RepoInfo
}>()
</script>

<template>
  <a
    :href="project.url"
    target="_blank"
    rel="noopener"
    class="card group relative flex h-full flex-col p-6 transition-all duration-200 hover:-translate-y-1 hover:border-accent/50 hover:shadow-xl hover:shadow-accent-2/10"
  >
    <div class="flex items-start justify-between gap-4">
      <h2 class="text-lg font-semibold">{{ project.title }}</h2>
      <FontAwesomeIcon
        icon="arrow-up-right-from-square"
        class="mt-1 text-sm text-muted transition-colors group-hover:text-accent"
      />
    </div>

    <div class="mt-2 flex-1 text-sm leading-relaxed text-muted [&_p+p]:mt-2">
      <ContentRenderer :value="project" />
    </div>

    <div
      class="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted"
    >
      <span
        v-for="tag in project.tags"
        :key="tag"
        class="rounded-md bg-surface-2 px-2 py-1 font-mono"
        >{{ tag }}</span
      >
      <span
        v-if="info && info.stars > 0"
        class="ml-auto inline-flex items-center gap-1"
        :title="`${info.stars} stars`"
      >
        <FontAwesomeIcon icon="star" class="text-accent" />
        {{ info.stars }}
      </span>
    </div>
  </a>
</template>
