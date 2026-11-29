<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const is404 = computed(() => props.error.statusCode === 404)

useSeoMeta({ title: is404.value ? 'Page introuvable' : 'Erreur' })
</script>

<template>
  <NuxtLayout>
    <div
      class="mx-auto flex max-w-xl flex-col items-center px-4 py-32 text-center"
    >
      <p class="font-mono text-7xl font-bold">
        <span class="text-gradient">{{ error.statusCode }}</span>
      </p>
      <h1 class="mt-6 text-2xl font-semibold">
        {{ is404 ? 'Cette page n’existe pas.' : 'Une erreur est survenue.' }}
      </h1>
      <button
        class="mt-10 inline-flex items-center gap-2 rounded-xl bg-fg px-5 py-3 text-sm font-medium text-bg"
        @click="clearError({ redirect: '/' })"
      >
        <FontAwesomeIcon icon="arrow-left" />
        Retour à l’accueil
      </button>
    </div>
  </NuxtLayout>
</template>
