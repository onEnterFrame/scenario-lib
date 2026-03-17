<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useSessionStore } from '../../stores/session'
import { useAuthoringStore } from '../../stores/authoring'
import EmptyState from '../../components/EmptyState.vue'
import {
  MagnifyingGlassIcon,
  ChevronUpDownIcon,
  PlayCircleIcon,
  ClockIcon,
} from '@heroicons/vue/24/outline'

const router = useRouter()
const sessionStore = useSessionStore()
const authoringStore = useAuthoringStore()

const searchQuery = ref('')
const sortField = ref('started_at')
const sortDir = ref('desc')

onMounted(async () => {
  await Promise.all([
    sessionStore.fetchSessions(),
    authoringStore.fetchRolePlays(),
  ])
})

const filteredSessions = computed(() => {
  let results = [...sessionStore.sessions]

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    results = results.filter(
      (s) =>
        s.learner_id?.toLowerCase().includes(q) ||
        getRolePlayTitle(s.role_play_id).toLowerCase().includes(q)
    )
  }

  results.sort((a, b) => {
    let aVal = a[sortField.value]
    let bVal = b[sortField.value]

    if (sortField.value === 'score') {
      aVal = a.evaluation_result?.overall_score ?? -1
      bVal = b.evaluation_result?.overall_score ?? -1
    }

    if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase()
      bVal = (bVal || '').toLowerCase()
    }

    if (sortDir.value === 'asc') return aVal > bVal ? 1 : -1
    return aVal < bVal ? 1 : -1
  })

  return results
})

function getRolePlayTitle(id) {
  const rp = authoringStore.getRolePlayById(id)
  return rp?.title || 'Unknown Role Play'
}

function toggleSort(field) {
  if (sortField.value === field) {
    sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortDir.value = 'desc'
  }
}

function formatDate(dateStr) {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatDuration(seconds) {
  if (!seconds) return '-'
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}m ${s}s`
}

function scoreBadgeClass(score) {
  if (score == null) return 'badge-slate'
  if (score >= 7) return 'badge-emerald'
  if (score >= 4) return 'badge-amber'
  return 'badge-rose'
}

function statusBadgeClass(status) {
  switch (status) {
    case 'completed': return 'badge-emerald'
    case 'active': return 'badge-indigo'
    case 'abandoned': return 'badge-slate'
    default: return 'badge-slate'
  }
}

const columns = [
  { key: 'learner_id', label: 'Learner', sortable: true },
  { key: 'role_play_id', label: 'Role Play', sortable: false },
  { key: 'started_at', label: 'Date', sortable: true },
  { key: 'duration_seconds', label: 'Duration', sortable: true },
  { key: 'score', label: 'Score', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
]
</script>

<template>
  <div class="space-y-8">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Session Reports</h1>
      <p class="mt-1 text-sm text-slate-500">
        View and analyze learner sessions across all role plays.
      </p>
    </div>

    <!-- Search -->
    <div class="relative max-w-md">
      <MagnifyingGlassIcon class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search by learner or role play..."
        class="form-input pl-10"
      />
    </div>

    <!-- Loading -->
    <div v-if="sessionStore.loading" class="card overflow-hidden">
      <div class="p-6 space-y-4">
        <div v-for="i in 5" :key="i" class="flex gap-4">
          <div class="skeleton h-5 w-24" />
          <div class="skeleton h-5 w-32" />
          <div class="skeleton h-5 w-20" />
          <div class="skeleton h-5 w-16" />
          <div class="skeleton h-5 w-16" />
          <div class="skeleton h-5 w-20" />
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="sessionStore.sessions.length === 0"
      class="flex flex-col items-center justify-center py-16 px-6 text-center"
    >
      <div class="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 mb-4">
        <PlayCircleIcon class="h-6 w-6 text-indigo-400" />
      </div>
      <h3 class="text-base font-semibold text-slate-900 mb-1">No sessions yet</h3>
      <p class="text-sm text-slate-500 max-w-xs mb-5">
        When learners launch a published role play and complete a voice session, their results show up here.
      </p>
      <button @click="router.push('/')" class="btn-secondary text-sm">
        Go to Library
      </button>
    </div>

    <!-- Table -->
    <div v-else class="card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-200">
          <thead class="bg-slate-50">
            <tr>
              <th
                v-for="col in columns"
                :key="col.key"
                scope="col"
                :class="[
                  'px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500',
                  col.sortable && 'cursor-pointer hover:text-slate-700 transition-colors duration-200 select-none',
                ]"
                @click="col.sortable && toggleSort(col.key)"
              >
                <span class="inline-flex items-center gap-1">
                  {{ col.label }}
                  <ChevronUpDownIcon v-if="col.sortable" class="h-3.5 w-3.5" />
                </span>
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr
              v-for="session in filteredSessions"
              :key="session.id"
              class="hover:bg-slate-50 cursor-pointer transition-colors duration-150"
              @click="router.push(`/reports/${session.id}`)"
            >
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                {{ session.learner_id }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                {{ getRolePlayTitle(session.role_play_id) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                {{ formatDate(session.started_at) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                <span class="inline-flex items-center gap-1">
                  <ClockIcon class="h-3.5 w-3.5" />
                  {{ formatDuration(session.duration_seconds) }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="scoreBadgeClass(session.evaluation_result?.overall_score)">
                  {{ session.evaluation_result?.overall_score != null ? session.evaluation_result.overall_score : '-' }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="statusBadgeClass(session.status)">{{ session.status }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Empty filter results -->
      <div
        v-if="filteredSessions.length === 0 && searchQuery"
        class="px-6 py-12 text-center text-sm text-slate-500"
      >
        No sessions match your search criteria.
      </div>
    </div>
  </div>
</template>
