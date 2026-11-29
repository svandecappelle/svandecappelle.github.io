<script setup lang="ts">
const props = defineProps<{
  jobs: StackJob[]
  technologies: string[]
  /** Reference date (build time), so SSR and hydration compute the same totals */
  now: string
}>()

// One colour per employer, in timeline order (most recent first)
const colors = ['bg-accent', 'bg-accent-2', 'bg-accent-3', 'bg-muted']
const color = (i: number) => colors[i % colors.length]

const now = computed(() => new Date(props.now))

const rows = computed(() =>
  yearsPerTechnology(props.jobs, props.technologies, now.value),
)

const max = computed(() => Math.max(1, ...rows.value.map((r) => r.months)))

const employers = computed(() =>
  props.jobs
    .map((job, i) => ({
      company: job.company ?? '',
      months: jobMonths(job, now.value),
      color: color(i),
    }))
    .filter((e) => e.company && e.months > 0),
)

const pct = (months: number) => `${((months / max.value) * 100).toFixed(2)}%`
</script>

<template>
  <div class="card p-6 sm:p-8">
    <ul class="space-y-3">
      <li
        v-for="row in rows"
        :key="row.name"
        class="grid grid-cols-[6.5rem_minmax(0,1fr)_3.5rem] items-center gap-3 text-sm sm:grid-cols-[8rem_minmax(0,1fr)_4rem] sm:gap-4"
      >
        <span class="truncate font-medium">{{ row.name }}</span>
        <span
          class="flex h-2.5 overflow-hidden rounded-full bg-surface-2"
          role="img"
          :aria-label="`${row.name} : ${formatDuration(row.months)} (${row.segments
            .map((s) => `${s.company} ${formatDuration(s.months)}`)
            .join(', ')})`"
        >
          <span
            v-for="seg in row.segments"
            :key="seg.company"
            :class="color(seg.colorIndex)"
            class="h-full first:rounded-l-full last:rounded-r-full"
            :style="{ width: pct(seg.months) }"
            :title="`${seg.company} · ${formatDuration(seg.months)}`"
          />
        </span>
        <span class="text-right font-mono text-xs text-muted">{{
          formatDuration(row.months)
        }}</span>
      </li>
    </ul>

    <ul
      class="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4 text-xs text-muted"
    >
      <li
        v-for="e in employers"
        :key="e.company"
        class="flex items-center gap-2"
      >
        <span class="size-2.5 rounded-full" :class="e.color" />
        {{ e.company }} · {{ formatDuration(e.months) }}
      </li>
    </ul>
  </div>
</template>
