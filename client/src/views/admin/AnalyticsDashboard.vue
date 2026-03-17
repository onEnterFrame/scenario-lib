<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useSessionStore } from '../../stores/session'
import { useAuthoringStore } from '../../stores/authoring'
import {
  PlayCircleIcon,
  ChartBarIcon,
  CheckBadgeIcon,
  BookOpenIcon,
  ClockIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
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

// Score distribution for bar chart
const scoreDistribution = computed(() => {
  const buckets = [
    { label: '0-2', count: 0, color: 'bg-rose-500' },
    { label: '3-4', count: 0, color: 'bg-amber-500' },
    { label: '5-6', count: 0, color: 'bg-amber-400' },
    { label: '7-8', count: 0, color: 'bg-emerald-400' },
    { label: '9-10', count: 0, color: 'bg-emerald-500' },
  ]

  sessionStore.sessions.forEach((s) => {
    const score = s.evaluation_result?.overall_score
    if (score == null) return
    if (score <= 2) buckets[0].count++
    else if (score <= 4) buckets[1].count++
    else if (score <= 6) buckets[2].count++
    else if (score <= 8) buckets[3].count++
    else buckets[4].count++
  })

  const maxCount = Math.max(...buckets.map((b) => b.count), 1)
  return buckets.map((b) => ({
    ...b,
    height: Math.max((b.count / maxCount) * 100, 4),
  }))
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

const statCards = computed(() => [
  {
    label: 'Total Sessions',
    value: totalSessions.value,
    icon: PlayCircleIcon,
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
  },
  {
    label: 'Average Score',
    value: avgScore.value != null ? avgScore.value : '-',
    icon: ChartBarIcon,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    suffix: avgScore.value != null ? '/10' : '',
  },
  {
    label: 'Pass Rate',
    value: passRate.value != null ? `${passRate.value}%` : '-',
    icon: CheckBadgeIcon,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
  },
  {
    label: 'Active Role Plays',
    value: activeRolePlays.value,
    icon: BookOpenIcon,
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet-600',
  },
])
</script>

<template>
  <div class="space-y-8">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Analytics Dashboard</h1>
      <p class="mt-1 text-sm text-slate-500">
        Overview of learner performance and engagement across all role plays.
      </p>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div v-for="i in 4" :key="i" class="card p-6">
          <div class="skeleton h-4 w-20 mb-3" />
          <div class="skeleton h-8 w-16" />
        </div>
      </div>
    </div>

    <template v-else>
      <!-- Stat Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div v-for="stat in statCards" :key="stat.label" class="card p-6">
          <div class="flex items-center gap-3 mb-3">
            <div :class="['flex h-9 w-9 items-center justify-center rounded-lg', stat.iconBg]">
              <component :is="stat.icon" :class="['h-5 w-5', stat.iconColor]" />
            </div>
            <span class="text-sm font-medium text-slate-500">{{ stat.label }}</span>
          </div>
          <p class="text-2xl font-bold text-slate-900">
            {{ stat.value }}<span v-if="stat.suffix" class="text-sm font-normal text-slate-400">{{ stat.suffix }}</span>
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Score Distribution -->
        <div class="card p-6">
          <h2 class="text-sm font-semibold text-slate-900 mb-6">Score Distribution</h2>

          <div v-if="totalSessions === 0" class="text-center py-12 text-sm text-slate-400">
            No scored sessions yet.
          </div>

          <div v-else class="flex items-end justify-between gap-3 h-48">
            <div
              v-for="bucket in scoreDistribution"
              :key="bucket.label"
              class="flex-1 flex flex-col items-center gap-2"
            >
              <span class="text-xs font-medium text-slate-500">{{ bucket.count }}</span>
              <div
                :class="['w-full rounded-t-lg transition-all duration-500', bucket.color]"
                :style="{ height: `${bucket.height}%` }"
              />
              <span class="text-xs text-slate-500">{{ bucket.label }}</span>
            </div>
          </div>
        </div>

        <!-- Scenario Performance -->
        <div class="card p-6">
          <h2 class="text-sm font-semibold text-slate-900 mb-6">Top Scenarios</h2>

          <div v-if="scenarioPerformance.length === 0" class="text-center py-12 text-sm text-slate-400">
            No scenario data available yet.
          </div>

          <div v-else class="space-y-4">
            <div
              v-for="scenario in scenarioPerformance"
              :key="scenario.id"
              class="flex items-center justify-between rounded-lg bg-slate-50 p-3"
            >
              <div class="min-w-0 flex-1">
                <p class="text-sm font-medium text-slate-900 truncate">{{ scenario.title }}</p>
                <p class="text-xs text-slate-500">{{ scenario.count }} sessions</p>
              </div>
              <div class="flex items-center gap-3 ml-4">
                <span v-if="scenario.avgScore != null" :class="scoreBadgeClass(scenario.avgScore)">
                  {{ scenario.avgScore }}
                </span>
                <span v-else class="badge-slate">-</span>
                <component
                  :is="scenario.avgScore >= 7 ? ArrowTrendingUpIcon : ArrowTrendingDownIcon"
                  v-if="scenario.avgScore != null"
                  :class="[
                    'h-4 w-4',
                    scenario.avgScore >= 7 ? 'text-emerald-500' : 'text-rose-500',
                  ]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Sessions -->
      <div class="card overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 class="text-sm font-semibold text-slate-900">Recent Sessions</h2>
          <button
            @click="router.push('/reports')"
            class="text-xs font-medium text-indigo-600 hover:text-indigo-500 transition-colors duration-200"
          >
            View all
          </button>
        </div>

        <div v-if="recentSessions.length === 0" class="p-8 text-center text-sm text-slate-400">
          No sessions yet.
        </div>

        <div v-else class="divide-y divide-slate-100">
          <div
            v-for="session in recentSessions"
            :key="session.id"
            class="flex items-center justify-between px-6 py-3.5 hover:bg-slate-50 cursor-pointer transition-colors duration-150"
            @click="router.push(`/reports/${session.id}`)"
          >
            <div class="flex items-center gap-4 min-w-0">
              <span class="text-sm font-medium text-slate-900 truncate max-w-[120px]">
                {{ session.learner_id }}
              </span>
              <span class="text-sm text-slate-500 truncate max-w-[200px]">
                {{ getRolePlayTitle(session.role_play_id) }}
              </span>
            </div>
            <div class="flex items-center gap-4 flex-shrink-0">
              <span class="text-xs text-slate-400 hidden sm:inline">
                {{ formatDate(session.started_at) }}
              </span>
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
