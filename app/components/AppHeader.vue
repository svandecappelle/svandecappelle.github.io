<script setup lang="ts">
const { site } = useAppConfig()
const route = useRoute()

const links = [
  { label: 'Profil', to: '/' },
  { label: 'Projets', to: '/projects' },
]
</script>

<template>
  <header
    class="sticky top-0 z-30 border-b print:hidden border-line bg-bg/70 backdrop-blur-md"
  >
    <nav
      class="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6"
    >
      <NuxtLink to="/" class="group flex items-center gap-3">
        <span
          class="grid size-9 place-items-center rounded-xl border border-line-strong bg-surface font-mono text-sm font-semibold transition-colors group-hover:border-accent"
        >
          {{ site.initials }}
        </span>
        <span class="hidden text-sm font-medium sm:inline">
          {{ site.name }}
        </span>
      </NuxtLink>

      <div class="flex items-center gap-1">
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:text-fg"
          active-class="!text-fg bg-surface-2"
        >
          {{ link.label }}
        </NuxtLink>
        <PrintButton v-if="route.path === '/'" class="ml-1" />
        <ThemeToggle :class="route.path === '/' ? '' : 'ml-1'" />
        <a
          :href="site.githubUrl"
          target="_blank"
          rel="noopener"
          class="ml-1 grid size-9 place-items-center rounded-lg text-muted transition-colors hover:text-fg"
          aria-label="GitHub"
        >
          <FontAwesomeIcon :icon="['fab', 'github']" class="text-lg" />
        </a>
      </div>
    </nav>
  </header>
</template>
