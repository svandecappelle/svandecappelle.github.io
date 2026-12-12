<script setup lang="ts">
defineProps<{ number?: number; title: string; id?: string }>()
</script>

<template>
  <div class="print-keep-next mb-8 flex items-baseline gap-4">
    <span
      v-if="number !== undefined"
      class="font-mono text-sm text-accent"
      aria-hidden="true"
      >{{ String(number).padStart(2, '0') }}</span
    >
    <h2 :id="id" class="text-2xl font-semibold tracking-tight sm:text-3xl">
      {{ title }}
    </h2>
    <span class="h-px flex-1 bg-line" aria-hidden="true" />
  </div>
</template>
