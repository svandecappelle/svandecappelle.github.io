<script setup lang="ts">
const props = defineProps<{
  items: {
    title?: string
    date?: string
    content?: string
    end?: string
    stack?: string[]
    roles?: { title: string; start: string; content?: string }[]
  }[]
  /** Reference date (build time) for durations of ongoing roles */
  now?: string
}>()

const now = computed(() => (props.now ? new Date(props.now) : new Date()))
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
      <div
        class="print-keep-next flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4"
      >
        <h3 class="text-lg font-semibold">{{ item.title }}</h3>
        <span class="font-mono text-xs text-muted">{{ item.date }}</span>
      </div>

      <!-- Role progression within the same employer -->
      <ol
        v-if="item.roles?.length"
        class="mt-4 space-y-3"
        :aria-label="`Postes chez ${item.title}`"
      >
        <li
          v-for="step in roleSteps(item.roles, item.end, now)"
          :key="step.from"
          class="relative flex gap-3"
        >
          <span
            class="relative mt-1.5 flex size-2.5 shrink-0 items-center justify-center"
            aria-hidden="true"
          >
            <span
              v-if="step.current"
              class="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-50"
            />
            <span
              class="relative size-2.5 rounded-full"
              :class="step.current ? 'bg-accent' : 'border border-line-strong'"
            />
          </span>
          <div class="min-w-0">
            <div
              class="print-keep-next flex flex-wrap items-baseline gap-x-3 gap-y-0.5"
            >
              <span
                class="font-medium"
                :class="step.current ? 'text-fg' : 'text-muted'"
                >{{ step.title }}</span
              >
              <span
                v-if="step.current"
                class="rounded-md bg-accent/15 px-1.5 py-0.5 text-[0.7rem] font-medium text-accent"
                >poste actuel</span
              >
            </div>
            <p class="print-keep-next font-mono text-xs text-muted">
              {{ formatMonth(step.from) }} →
              {{ step.to ? formatMonth(step.to) : "aujourd'hui" }}
              · {{ formatDurationExact(step.months) }}
            </p>
            <div
              v-if="step.content"
              class="md mt-2"
              v-html="renderMarkdown(step.content)"
            />
          </div>
        </li>
      </ol>

      <!-- Content comes from our own yml files, rendered as markdown -->
      <div
        v-if="item.content"
        class="md mt-4"
        v-html="renderMarkdown(item.content)"
      />
      <ul
        v-if="item.stack?.length"
        class="print-avoid mt-4 flex flex-wrap gap-1.5"
        :aria-label="`Stack ${item.title}`"
      >
        <li
          v-for="tech in item.stack"
          :key="tech"
          class="rounded-md border border-line bg-surface-2 px-2 py-0.5 font-mono text-xs text-muted"
        >
          {{ tech }}
        </li>
      </ul>
    </li>
  </ol>
</template>
