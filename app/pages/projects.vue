<script setup lang="ts">
const { site } = useAppConfig()

const { data: projects } = await useAsyncData('projects', () =>
  queryCollection('projects').order('index', 'ASC').all(),
)

// Activity + star counts, snapshotted at build time (see useGithubSnapshot).
const { data: github } = await useGithubSnapshot()

function repoInfo(url: string) {
  const name = url.split('/').filter(Boolean).pop()?.toLowerCase()
  return github.value.repos.find((r) => r.name.toLowerCase() === name)
}

useSeoMeta({
  title: 'Projets',
  description: 'Projets open source de Steeve Vandecappelle.',
})
</script>

<template>
  <div class="mx-auto max-w-5xl px-4 pt-20 pb-24 sm:px-6 sm:pt-28">
    <header class="mb-14 max-w-2xl">
      <p class="mb-4 font-mono text-sm text-accent">~/projects</p>
      <h1 class="text-4xl font-bold tracking-tight sm:text-5xl">
        Projets <span class="text-gradient">open source</span>
      </h1>
      <p class="mt-4 text-lg text-muted">
        Des outils et applications construits sur mon temps libre — du C bas
        niveau aux applications web.
      </p>
    </header>

    <ContributionHeatmap
      class="mb-10"
      :calendar="github.calendar"
      :user="site.githubUser"
    />

    <div class="grid gap-10 lg:grid-cols-[1fr_20rem]">
      <ul class="grid gap-4 sm:grid-cols-2">
        <li v-for="project in projects" :key="project.path">
          <ProjectCard :project="project" :info="repoInfo(project.url)" />
        </li>
      </ul>

      <aside class="lg:sticky lg:top-24 lg:self-start">
        <GithubActivity
          :user="site.githubUser"
          :activity="github.activity"
          :fetched-at="github.fetchedAt"
        />
      </aside>
    </div>
  </div>
</template>
