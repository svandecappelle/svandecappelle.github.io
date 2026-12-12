<script setup lang="ts">
const { site } = useAppConfig()

const { data } = await useAsyncData('home', async () => {
  const [profile, cv] = await Promise.all([
    queryCollection('profile').order('index', 'ASC').all(),
    queryCollection('cv').order('index', 'ASC').all(),
  ])
  // Stored in the payload so durations computed "until now" are the same
  // during prerender and hydration (the daily rebuild keeps them current).
  return { profile, cv, builtAt: new Date().toISOString() }
})

// The intro (index 0) becomes the hero; the yml blocks become sections,
// ordered by their `index`.
const intro = computed(() => data.value?.profile.find((p) => p.index === 0))

const sections = computed(() => data.value?.cv ?? [])

// Jobs with dates and a stack feed the years-per-technology chart
const jobs = computed(() =>
  sections.value
    .filter((s) => s.type === 'timeline')
    .flatMap((s) => s.items)
    .filter((item) => item.start),
)

const printCv = usePrintCv()

// Shown at the top of the printed CV, where the header and buttons are hidden
const siteHost = `${site.githubUser}.github.io`
const printedOn = computed(() =>
  new Date(data.value?.builtAt ?? Date.now()).toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
  }),
)

useSeoMeta({
  title: 'Profil',
  description: intro.value?.title,
})
</script>

<template>
  <div class="mx-auto max-w-5xl px-4 sm:px-6">
    <!-- Hero -->
    <section class="print-hero pt-20 pb-24 sm:pt-28 sm:pb-32">
      <p class="mb-5 font-mono text-sm text-accent print:hidden">
        Bonjour, je suis
      </p>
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
      <ul class="print-contact hidden">
        <li>
          <FontAwesomeIcon :icon="['fab', 'github']" fixed-width />
          github.com/{{ site.githubUser }}
        </li>
        <li>{{ siteHost }}</li>
        <li>CV à jour en {{ printedOn }}</li>
      </ul>
      <div class="mt-10 flex flex-wrap gap-3 print:hidden">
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
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-xl border border-line-strong bg-surface/60 px-5 py-3 text-sm font-medium transition-colors hover:border-accent"
          @click="printCv"
        >
          <FontAwesomeIcon icon="file-pdf" />
          CV en PDF
        </button>
      </div>
    </section>

    <!-- CV sections -->
    <section
      v-for="(section, i) in sections"
      :key="section.index"
      class="print-section pb-24"
      :aria-labelledby="`section-${section.index}`"
    >
      <SectionHeading
        :id="`section-${section.index}`"
        :number="i + 1"
        :title="section.title"
      />
      <SkillChips v-if="section.type === 'items'" :items="section.items" />
      <StackBars
        v-else-if="section.type === 'stack'"
        :jobs="jobs"
        :technologies="section.technologies"
        :now="data!.builtAt"
      />
      <div v-else class="card p-6 sm:p-8">
        <TimelineList :items="section.items" :now="data!.builtAt" />
      </div>
    </section>
  </div>
</template>
