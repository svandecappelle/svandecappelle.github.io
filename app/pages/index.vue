<script setup lang="ts">
const { site } = useAppConfig()

const { data } = await useAsyncData('home', async () => {
  const [profile, cv] = await Promise.all([
    queryCollection('profile').order('index', 'ASC').all(),
    queryCollection('cv').order('index', 'ASC').all(),
  ])
  return { profile, cv }
})

// The intro (index 0) becomes the hero; every other block is a section,
// ordered by the `index` frontmatter shared by md and yml files.
const intro = computed(() => data.value?.profile.find((p) => p.index === 0))

const sections = computed(() => {
  if (!data.value) return []
  const md = data.value.profile
    .filter((p) => p.index !== 0)
    .map((doc) => ({ kind: 'code' as const, index: doc.index, doc }))
  const yml = data.value.cv.map((block) => ({
    kind: block.type,
    index: block.index,
    block,
  }))
  return [...md, ...yml].sort((a, b) => a.index - b.index)
})

useSeoMeta({
  title: 'Profil',
  description: intro.value?.title,
})
</script>

<template>
  <div class="mx-auto max-w-5xl px-4 sm:px-6">
    <!-- Hero -->
    <section class="pt-20 pb-24 sm:pt-28 sm:pb-32">
      <p class="mb-5 font-mono text-sm text-accent">Bonjour, je suis</p>
      <h1 class="text-5xl leading-[1.05] font-bold tracking-tight sm:text-7xl">
        <span class="text-gradient">{{ site.name }}</span>
      </h1>
      <p
        v-if="intro"
        class="mt-6 max-w-2xl text-xl font-medium text-fg sm:text-2xl"
      >
        {{ intro.title }}
      </p>
      <div
        v-if="intro"
        class="mt-4 max-w-2xl text-lg leading-relaxed text-muted [&_p+p]:mt-1"
      >
        <ContentRenderer :value="intro" />
      </div>
      <div class="mt-10 flex flex-wrap gap-3">
        <NuxtLink
          to="/projects"
          class="group inline-flex items-center gap-2 rounded-xl bg-fg px-5 py-3 text-sm font-medium text-bg transition-transform hover:-translate-y-0.5"
        >
          Voir mes projets
          <FontAwesomeIcon
            icon="arrow-right"
            class="transition-transform group-hover:translate-x-0.5"
          />
        </NuxtLink>
        <a
          :href="site.githubUrl"
          target="_blank"
          rel="noopener"
          class="inline-flex items-center gap-2 rounded-xl border border-line-strong bg-surface/60 px-5 py-3 text-sm font-medium transition-colors hover:border-accent"
        >
          <FontAwesomeIcon :icon="['fab', 'github']" />
          {{ site.githubUser }}
        </a>
      </div>
    </section>

    <!-- CV sections -->
    <section
      v-for="(section, i) in sections"
      :key="section.index"
      class="pb-24"
      :aria-labelledby="`section-${section.index}`"
    >
      <template v-if="section.kind === 'code'">
        <SectionHeading
          :id="`section-${section.index}`"
          :number="i + 1"
          :title="section.doc.title"
        />
        <p v-if="section.doc.description" class="-mt-4 mb-6 text-muted">
          {{ section.doc.description }}
        </p>
        <CodeWindow :filename="section.doc.filename">
          <ContentRenderer :value="section.doc" />
        </CodeWindow>
      </template>

      <template v-else>
        <SectionHeading
          :id="`section-${section.index}`"
          :number="i + 1"
          :title="section.block.title"
        />
        <SkillChips
          v-if="section.kind === 'items'"
          :items="section.block.items"
        />
        <div v-else class="card p-6 sm:p-8">
          <TimelineList :items="section.block.items" />
        </div>
      </template>
    </section>
  </div>
</template>
