<script setup lang="ts">
defineProps<{ filename?: string }>()
</script>

<template>
  <!-- Always dark, like a terminal, in both colour schemes -->
  <div
    class="overflow-hidden rounded-2xl border border-white/10 bg-[#0d1117] text-[#e6edf3] shadow-2xl shadow-black/30"
  >
    <div
      class="flex items-center gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-3"
    >
      <span class="size-3 rounded-full bg-[#ff5f57]" />
      <span class="size-3 rounded-full bg-[#febc2e]" />
      <span class="size-3 rounded-full bg-[#28c840]" />
      <span class="ml-3 font-mono text-xs text-white/50">{{
        filename ?? 'snippet'
      }}</span>
    </div>
    <div class="code-body">
      <slot />
    </div>
  </div>
</template>
