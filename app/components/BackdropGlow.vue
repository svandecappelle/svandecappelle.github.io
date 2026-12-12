<template>
  <!-- Soft colour glows recreating the old indigo → magenta → coral background -->
  <div
    aria-hidden="true"
    class="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[42rem] overflow-hidden print:hidden"
    :style="{ opacity: 'var(--glow-opacity)' }"
  >
    <div
      class="absolute -top-48 -left-40 size-[34rem] rounded-full bg-accent-3 blur-[140px]"
    />
    <div
      class="absolute -top-24 left-1/2 size-[28rem] -translate-x-1/3 rounded-full bg-accent-2/80 blur-[150px]"
    />
    <div
      class="absolute top-40 -right-40 size-[30rem] rounded-full bg-accent/70 blur-[160px]"
    />
    <div
      class="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-b from-transparent to-bg"
    />
  </div>
</template>
