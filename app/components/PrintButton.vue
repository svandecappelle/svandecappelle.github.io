<script setup lang="ts">
const print = usePrintCv()
const label = 'Télécharger le CV en PDF'
</script>

<template>
  <button
    type="button"
    class="grid size-9 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-fg"
    :aria-label="label"
    :title="label"
    @click="print"
  >
    <FontAwesomeIcon icon="file-pdf" class="text-base" fixed-width />
  </button>
</template>
