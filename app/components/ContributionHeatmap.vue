<script setup lang="ts">
const props = defineProps<{
  calendar: ContributionCalendar
  user: string
}>()

const MONTHS = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
]

// Dates are plain 'YYYY-MM-DD': read them in UTC so SSR and hydration agree.
const utc = (date: string) => new Date(`${date}T00:00:00Z`)

const fullDate = (date: string) =>
  utc(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

/** Columns of 7 days (Sunday first, like GitHub), padded at the start. */
const weeks = computed(() => {
  const days = props.calendar.days
  if (!days.length) return []
  const cols: (ContributionDay | null)[][] = []
  let col: (ContributionDay | null)[] = Array(
    utc(days[0]!.date).getUTCDay(),
  ).fill(null)
  for (const day of days) {
    col.push(day)
    if (col.length === 7) {
      cols.push(col)
      col = []
    }
  }
  if (col.length) cols.push(col)
  return cols
})

/**
 * Month label on the first column of each month, dropped when the next
 * month starts less than 3 columns later (the labels would overlap).
 */
const monthLabels = computed(() => {
  let previous = -1
  const labels = weeks.value.map((week) => {
    const first = week.find(Boolean)
    const month = first ? utc(first.date).getUTCMonth() : previous
    const label = month !== previous ? (MONTHS[month] ?? '') : ''
    previous = month
    return label
  })
  return labels.map((label, i) =>
    label && labels.slice(i + 1, i + 3).some(Boolean) ? '' : label,
  )
})

const levelClass = [
  'bg-surface-2',
  'bg-accent/25',
  'bg-accent/50',
  'bg-accent/75',
  'bg-accent',
]

const stats = computed(() => {
  const days = props.calendar.days
  const active = days.filter((d) => d.count > 0).length
  const best = days.reduce<ContributionDay | null>(
    (top, d) => (!top || d.count > top.count ? d : top),
    null,
  )
  let streak = 0
  for (let i = days.length - 1; i >= 0 && days[i]!.count > 0; i--) streak++
  return { active, best, streak }
})

const label = (day: ContributionDay) =>
  `${day.count === 0 ? 'Aucune' : day.count} contribution${day.count > 1 ? 's' : ''} le ${fullDate(day.date)}`

// On narrow screens the grid scrolls horizontally: show the most recent weeks.
const scroller = ref<HTMLElement | null>(null)
onMounted(() => {
  if (scroller.value) scroller.value.scrollLeft = scroller.value.scrollWidth
})
</script>

<template>
  <section v-if="calendar.days.length" class="card p-6 sm:p-8">
    <div
      class="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2"
    >
      <h2 class="text-lg font-semibold">
        <span class="text-gradient">{{
          calendar.total.toLocaleString('fr-FR')
        }}</span>
        contributions sur les 12 derniers mois
      </h2>
      <a
        :href="`https://github.com/${user}`"
        target="_blank"
        rel="noopener"
        class="inline-flex items-center gap-2 text-xs text-muted hover:text-fg"
      >
        <FontAwesomeIcon :icon="['fab', 'github']" />
        Voir le profil
      </a>
    </div>

    <div ref="scroller" class="overflow-x-auto pb-2">
      <div class="mx-auto flex w-max gap-[3px]">
        <!-- Weekday labels (rows are Sunday → Saturday) -->
        <div
          class="mr-1 grid grid-rows-[1rem_repeat(7,11px)] gap-[3px] text-[10px] leading-[11px] text-muted"
          aria-hidden="true"
        >
          <span />
          <span />
          <span>lun.</span>
          <span />
          <span>mer.</span>
          <span />
          <span>ven.</span>
          <span />
        </div>

        <div
          v-for="(week, w) in weeks"
          :key="w"
          class="grid grid-rows-[1rem_repeat(7,11px)] gap-[3px]"
        >
          <span
            class="text-[10px] leading-none whitespace-nowrap text-muted"
            aria-hidden="true"
            >{{ monthLabels[w] }}</span
          >
          <span
            v-for="(day, d) in week"
            :key="d"
            class="size-[11px] rounded-[3px]"
            :class="day ? levelClass[day.level] : ''"
            :title="day ? label(day) : undefined"
            :aria-label="day ? label(day) : undefined"
            :role="day ? 'img' : undefined"
          />
        </div>
      </div>
    </div>

    <div
      class="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-xs text-muted"
    >
      <dl class="flex flex-wrap gap-x-6 gap-y-1">
        <div class="flex gap-1.5">
          <dt>Jours actifs</dt>
          <dd class="font-mono text-fg">{{ stats.active }}</dd>
        </div>
        <div v-if="stats.best && stats.best.count" class="flex gap-1.5">
          <dt>Record</dt>
          <dd class="font-mono text-fg">
            {{ stats.best.count }}
            <span class="text-muted">le {{ fullDate(stats.best.date) }}</span>
          </dd>
        </div>
        <div v-if="stats.streak" class="flex gap-1.5">
          <dt>Série en cours</dt>
          <dd class="font-mono text-fg">{{ stats.streak }} j</dd>
        </div>
      </dl>
      <div class="flex items-center gap-1.5" aria-hidden="true">
        <span>Moins</span>
        <span
          v-for="cls in levelClass"
          :key="cls"
          class="size-[11px] rounded-[3px]"
          :class="cls"
        />
        <span>Plus</span>
      </div>
    </div>
  </section>
</template>
