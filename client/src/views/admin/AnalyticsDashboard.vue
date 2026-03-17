<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useSessionStore } from '../../stores/session'
import { useAuthoringStore } from '../../stores/authoring'
import {
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ArrowRightIcon,
  ChevronRightIcon,
} from '@heroicons/vue/24/outline'

const router = useRouter()
const sessionStore = useSessionStore()
const authoringStore = useAuthoringStore()

const loading = ref(true)

onMounted(async () => {
  try {
    await Promise.all([
      sessionStore.fetchSessions(),
      authoringStore.fetchAll(),
    ])
  } catch {
    // Error handled
  } finally {
    loading.value = false
  }
})

const totalSessions = computed(() => sessionStore.sessions.length)
const completedSessions = computed(() => sessionStore.completedSessions.length)
const avgScore = computed(() => sessionStore.averageScore)
const passRate = computed(() => sessionStore.passRate)
const activeRolePlays = computed(() => authoringStore.publishedRolePlays.length)

const recentSessions = computed(() => {
  return [...sessionStore.sessions]
    .sort((a, b) => new Date(b.started_at) - new Date(a.started_at))
    .slice(0, 8)
})

// Score distribution as segments for a stacked bar
const scoreDistribution = computed(() => {
  const buckets = [
    { label: '0-2', count: 0, color: 'bg-rose-400', tooltip: 'Needs work' },
    { label: '3-4', count: 0, color: 'bg-amber-400', tooltip: 'Below average' },
    { label: '5-6', count: 0, color: 'bg-yellow-300', tooltip: 'Average' },
    { label: '7-8', count: 0, color: 'bg-emerald-400', tooltip: 'Good' },
    { label: '9-10', count: 0, color: 'bg-emerald-600', tooltip: 'Excellent' },
  ]

  let scored = 0
  sessionStore.sessions.forEach((s) => {
    const score = s.evaluation_result?.overall_score
    if (score == null) return
    scored++
    if (score <= 2) buckets[0].count++
    else if (score <= 4) buckets[1].count++
    else if (score <= 6) buckets[2].count++
    else if (score <= 8) buckets[3].count++
    else buckets[4].count++
  })

  return {
    total: scored,
    segments: buckets
      .filter((b) => b.count > 0)
      .map((b) => ({
        ...b,
        pct: Math.round((b.count / Math.max(scored, 1)) * 100),
      })),
  }
})

// Scenario performance
const scenarioPerformance = computed(() => {
  const map = new Map()

  sessionStore.sessions.forEach((s) => {
    if (!s.role_play_id) return
    if (!map.has(s.role_play_id)) {
      map.set(s.role_play_id, { scores: [], count: 0 })
    }
    const entry = map.get(s.role_play_id)
    entry.count++
    if (s.evaluation_result?.overall_score != null) {
      entry.scores.push(s.evaluation_result.overall_score)
    }
  })

  return Array.from(map.entries())
    .map(([id, data]) => ({
      id,
      title: authoringStore.getRolePlayById(id)?.title || 'Unknown',
      count: data.count,
      avgScore: data.scores.length > 0
        ? Math.round((data.scores.reduce((a, b) => a + b, 0) / data.scores.length) * 10) / 10
        : null,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
})

function formatDate(dateStr) {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

function getRolePlayTitle(id) {
  return authoringStore.getRolePlayById(id)?.title || 'Unknown'
}

function scoreBadgeClass(score) {
  if (score == null) return 'badge-slate'
  if (score >= 7) return 'badge-emerald'
  if (score >= 4) return 'badge-amber'
  return 'badge-rose'
}

function scoreBarWidth(score) {
  if (score == null) return '0%'
  return `${Math.round((score / 10) * 100)}%`
}

function scoreBarColor(score) {
  if (score == null) return 'bg-slate-200'
  if (score >= 7) return 'bg-emerald-500'
  if (score >= 4) return 'bg-amber-500'
  return 'bg-rose-500'
}
</script>

<template>
  <div class="space-y-10">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Analytics</h1>
      <p class="mt-1 text-sm text-slate-500">
        Performance across {{ activeRolePlays }} active role play{{ activeRolePlays !== 1 ? 's' : '' }}.
      </p>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-8">
      <div class="grid grid-cols-2 gap-8">
        <div class="space-y-3">
          <div class="skeleton h-4 w-20" />
          <div class="skeleton h-16 w-28" />
          <div class="skeleton h-3 w-32" />
        </div>
        <div class="space-y-3">
          <div class="skeleton h-4 w-20" />
          <div class="skeleton h-16 w-20" />
          <div class="skeleton h-3 w-32" />
        </div>
      </div>
      <div class="skeleton h-8 w-full rounded-full" />
      <div class="card p-6">
        <div class="skeleton h-4 w-32 mb-4" />
        <div v-for="i in 3" :key="i" class="skeleton h-12 w-full mt-3" />
      </div>
    </div>

    <template v-else>
      <!-- Hero Metrics — asymmetric 2-up -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-12">
        <!-- Pass Rate (primary) -->
        <div>
          <p class="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">Pass Rate</p>
          <div class="flex items-baseline gap-2">
            <span class="text-6xl font-extrabold tracking-tight text-slate-900 tabular-nums leading-none">
              {{ passRate != null ? passRate : '--' }}
            </span>
            <span v-if="passRate != null" class="text-2xl font-semibold text-slate-400">%</span>
          </div>
          <p class="mt-2 text-sm text-slate-500">
            <span class="font-medium text-slate-700">{{ completedSessions }}</span> completed of
            <span class="font-medium text-slate-700">{{ totalSessions }}</span> total sessions
          </p>
        </div>

        <!-- Average Score (secondary) -->
        <div>
          <p class="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">Avg. Score</p>
          <div class="flex items-baseline gap-1.5">
            <span class="text-6xl font-extrabold tracking-tight text-slate-900 tabular-nums leading-none">
              {{ avgScore != null ? avgScore : '--' }}
            </span>
            <span v-if="avgScore != null" class="text-lg font-medium text-slate-300">/10</span>
          </div>
          <div v-if="avgScore != null" class="mt-3 w-full max-w-[200px]">
            <div class="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                :class="['h-full rounded-full transition-all duration-700', scoreBarColor(avgScore)]"
                :style="{ width: scoreBarWidth(avgScore) }"
              />
            </div>
          </div>
          <p v-else class="mt-2 text-sm text-slate-500">No scored sessions yet</p>
        </div>
      </div>

      <!-- Score Distribution — stacked horizontal bar -->
      <div v-if="scoreDistribution.total > 0">
        <div class="flex items-center justify-between mb-3">
          <p class="text-xs font-semibold uppercase tracking-widest text-slate-400">Score Distribution</p>
          <p class="text-xs text-slate-400">{{ scoreDistribution.total }} scored sessions</p>
        </div>
        <div class="flex h-7 w-full overflow-hidden rounded-full bg-slate-100 gap-px">
          <div
            v-for="seg in scoreDistribution.segments"
            :key="seg.label"
            :class="['h-full first:rounded-l-full last:rounded-r-full transition-all duration-500 relative group/seg', seg.color]"
            :style="{ width: `${Math.max(seg.pct, 3)}%` }"
            :title="`${seg.label}: ${seg.count} sessions (${seg.pct}%)`"
          >
            <span
              v-if="seg.pct >= 12"
              class="absolute inset-0 flex items-center justify-center text-[11px] font-bold text-white/90"
            >
              {{ seg.count }}
            </span>
          </div>
        </div>
        <div class="flex items-center justify-between mt-2 text-[11px] text-slate-400">
          <span>Low (0-2)</span>
          <span>High (9-10)</span>
        </div>
      </div>

      <!-- Two-column: Scenarios + Recent Sessions -->
      <div class="grid grid-cols-1 lg:grid-cols-5 gap-6">

        <!-- Scenario Performance (wider) -->
        <div class="lg:col-span-3 card overflow-hidden">
          <div class="px-6 py-4 border-b border-slate-100">
            <h2 class="text-sm font-semibold text-slate-900">Scenario Performance</h2>
          </div>

          <div v-if="scenarioPerformance.length === 0" class="p-8 text-center text-sm text-slate-400">
            No scenario data yet.
          </div>

          <div v-else class="divide-y divide-slate-100">
            <div
              v-for="scenario in scenarioPerformance"
              :key="scenario.id"
              class="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 cursor-pointer transition-colors duration-150"
              @click="router.push(`/role-plays/${scenario.id}/preview`)"
            >
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2">
                  <p class="text-sm font-medium text-slate-900 truncate">{{ scenario.title }}</p>
                  <ChevronRightIcon class="h-3.5 w-3.5 text-slate-300 flex-shrink-0" />
                </div>
                <p class="text-xs text-slate-500 mt-0.5">{{ scenario.count }} session{{ scenario.count !== 1 ? 's' : '' }}</p>
              </div>
              <!-- Score bar -->
              <div class="flex items-center gap-3 w-40 flex-shrink-0">
                <div class="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    :class="['h-full rounded-full transition-all duration-500', scoreBarColor(scenario.avgScore)]"
                    :style="{ width: scoreBarWidth(scenario.avgScore) }"
                  />
                </div>
                <span class="text-sm font-semibold text-slate-700 tabular-nums w-8 text-right">
                  {{ scenario.avgScore ?? '-' }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Sessions (narrower) -->
        <div class="lg:col-span-2 card overflow-hidden">
          <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 class="text-sm font-semibold text-slate-900">Recent</h2>
            <button
              @click="router.push('/reports')"
              class="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-500 transition-colors duration-200"
            >
              All
              <ArrowRightIcon class="h-3 w-3" />
            </button>
          </div>

          <div v-if="recentSessions.length === 0" class="p-8 text-center text-sm text-slate-400">
            No sessions yet.
          </div>

          <div v-else class="divide-y divide-slate-100">
            <div
              v-for="session in recentSessions"
              :key="session.id"
              class="flex items-center justify-between px-5 py-3 hover:bg-slate-50 cursor-pointer transition-colors duration-150"
              @click="router.push(`/reports/${session.id}`)"
            >
              <div class="min-w-0">
                <p class="text-sm font-medium text-slate-900 truncate max-w-[140px]">
                  {{ getRolePlayTitle(session.role_play_id) }}
                </p>
                <p class="text-[11px] text-slate-400 mt-0.5">
                  {{ formatDate(session.started_at) }}
                </p>
              </div>
              <span :class="scoreBadgeClass(session.evaluation_result?.overall_score)">
                {{ session.evaluation_result?.overall_score ?? '-' }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
