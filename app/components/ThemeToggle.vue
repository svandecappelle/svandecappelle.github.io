<script setup lang="ts">
type Theme = 'dark' | 'light'

// Server render is always "dark" (the default); the real value is read
// after mount from the attribute set by the inline head script.
const theme = ref<Theme>('dark')

onMounted(() => {
  theme.value =
    document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
})

function toggle() {
  const next: Theme = theme.value === 'dark' ? 'light' : 'dark'
  const root = document.documentElement

  root.classList.add('theme-transition')
  if (next === 'light') root.dataset.theme = 'light'
  else delete root.dataset.theme
  window.setTimeout(() => root.classList.remove('theme-transition'), 300)

  try {
    if (next === 'light') localStorage.setItem('theme', 'light')
    else localStorage.removeItem('theme')
  } catch {
    // Storage unavailable (private mode…): the choice lasts for this page only
  }
  theme.value = next
}

const label = computed(() =>
  theme.value === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre',
)
</script>

<template>
  <button
    type="button"
    class="grid size-9 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-fg"
    :aria-label="label"
    :title="label"
    @click="toggle"
  >
    <FontAwesomeIcon
      :icon="theme === 'dark' ? 'sun' : 'moon'"
      class="text-base"
      fixed-width
    />
  </button>
</template>
