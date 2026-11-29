<script setup lang="ts">
defineProps<{
  items: { title?: string; date?: string; content?: string }[]
}>()
</script>

<template>
  <ol class="relative ml-1.5 border-l border-line">
    <li
      v-for="item in items"
      :key="`${item.title}-${item.date}`"
      class="relative pb-10 pl-8 last:pb-0"
    >
      <span
        class="absolute top-1.5 -left-[7px] size-3.5 rounded-full border-2 border-bg bg-gradient-to-br from-accent-2 to-accent ring-4 ring-bg"
        aria-hidden="true"
      />
      <div class="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
        <h3 class="text-lg font-semibold">{{ item.title }}</h3>
        <span class="font-mono text-xs text-muted">{{ item.date }}</span>
      </div>
      <!-- Content comes from our own yml files, rendered as markdown -->
      <div class="md mt-3" v-html="renderMarkdown(item.content)" />
    </li>
  </ol>
</template>
