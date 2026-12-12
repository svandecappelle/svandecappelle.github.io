<script setup lang="ts">
const { site } = useAppConfig()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="relative border-t border-line print:hidden">
    <div
      class="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-8 text-xs text-muted sm:flex-row sm:px-6"
    >
      <span>&copy; {{ year }} {{ site.name }}</span>
      <span class="font-mono">
        built with Nuxt · hosted on
        <a
          :href="`${site.githubUrl}/${site.githubUser}.github.io`"
          class="text-fg underline-offset-2 hover:underline"
          target="_blank"
          rel="noopener"
          >GitHub Pages</a
        >
      </span>
    </div>
  </footer>
</template>
