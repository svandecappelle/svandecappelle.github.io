<script setup lang="ts">
defineProps<{ items: { name?: string; icon?: string }[] }>()
</script>

<template>
  <ul class="flex flex-wrap gap-2.5">
    <li
      v-for="item in items"
      :key="item.name"
      class="flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-sm transition-colors hover:border-accent/60"
    >
      <FontAwesomeIcon
        v-if="item.icon"
        :icon="['fab', item.icon]"
        class="text-muted"
        fixed-width
      />
      <span>{{ item.name }}</span>
    </li>
  </ul>
</template>
