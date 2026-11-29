<template>
  <div class="relative flex min-h-dvh flex-col overflow-x-clip">
    <BackdropGlow />
    <AppHeader />
    <main class="relative flex-1">
      <slot />
    </main>
    <AppFooter />
  </div>
</template>
