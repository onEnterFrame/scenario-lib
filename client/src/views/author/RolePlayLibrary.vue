<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthoringStore } from '../../stores/authoring'
import EmptyState from '../../components/EmptyState.vue'
import {
  MagnifyingGlassIcon,
  PlusIcon,
  BuildingLibraryIcon,
  PencilSquareIcon,
  EyeIcon,
  AcademicCapIcon,
  UserCircleIcon,
  FunnelIcon,
} from '@heroicons/vue/24/outline'

const router = useRouter()
const store = useAuthoringStore()

const searchQuery = ref('')
const statusFilter = ref('all')

const statusOptions = [
  { value: 'all', label: 'All Status' },
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'archived', label: 'Archived' },
]

onMounted(() => {
  store.fetchAll()
})

const filteredRolePlays = computed(() => {
  let results = store.rolePlays

  if (statusFilter.value !== 'all') {
    results = results.filter((rp) => rp.status === statusFilter.value)
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    results = results.filter(
      (rp) =>
        rp.title?.toLowerCase().includes(q) ||
        rp.industry?.toLowerCase().includes(q) ||
        rp.tags?.some((t) => t.toLowerCase().includes(q))
    )
  }

  return results
})

function getCoachTitle(id) {
  const coach = store.getCoachById(id)
  return coach?.title || 'Unknown Coach'
}

function getCharacterName(id) {
  const char = store.getCharacterById(id)
  return char?.name || 'Unknown Character'
}

function getScenarioSnippet(id) {
  const scenario = store.getScenarioById(id)
  return scenario?.objective || scenario?.situation || ''
}

function statusBadgeClass(status) {
  switch (status) {
    case 'published':
      return 'badge-emerald'
    case 'archived':
      return 'badge-amber'
    default:
      return 'badge-slate'
  }
}
</script>

<template>
  <div class="space-y-8">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Role Play Library</h1>
        <p class="mt-1 text-sm text-slate-500">
          Browse, search, and manage your role play scenarios.
        </p>
      </div>
      <button @click="router.push('/create')" class="btn-primary flex-shrink-0">
        <PlusIcon class="h-4 w-4" />
        Create New
      </button>
    </div>

    <!-- Search & Filter Bar -->
    <div class="flex flex-col sm:flex-row gap-3">
      <div class="relative flex-1">
        <MagnifyingGlassIcon class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search role plays..."
          class="form-input pl-10"
        />
      </div>
      <div class="relative">
        <FunnelIcon class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <select v-model="statusFilter" class="form-select pl-10 min-w-[160px]">
          <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="store.loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="i in 6" :key="i" class="card p-6 space-y-4">
        <div class="flex items-center justify-between">
          <div class="skeleton h-5 w-16 rounded-full" />
          <div class="skeleton h-5 w-20 rounded-full" />
        </div>
        <div class="skeleton h-6 w-3/4" />
        <div class="skeleton h-4 w-full" />
        <div class="skeleton h-4 w-2/3" />
        <div class="flex gap-2 pt-2">
          <div class="skeleton h-6 w-24 rounded-full" />
          <div class="skeleton h-6 w-20 rounded-full" />
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <EmptyState
      v-else-if="filteredRolePlays.length === 0 && !searchQuery && statusFilter === 'all'"
      title="No role plays yet"
      description="Create your first role play to get started with voice-first AI learning scenarios."
    >
      <template #icon>
        <BuildingLibraryIcon class="h-10 w-10 text-slate-300" />
      </template>
      <template #action>
        <button @click="router.push('/create')" class="btn-primary">
          <PlusIcon class="h-4 w-4" />
          Create Your First Role Play
        </button>
      </template>
    </EmptyState>

    <!-- No Results -->
    <EmptyState
      v-else-if="filteredRolePlays.length === 0"
      title="No matching role plays"
      description="Try adjusting your search or filter criteria."
    >
      <template #icon>
        <MagnifyingGlassIcon class="h-10 w-10 text-slate-300" />
      </template>
    </EmptyState>

    <!-- Role Play Grid -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="rp in filteredRolePlays"
        :key="rp.id"
        class="card overflow-hidden hover:ring-indigo-300 hover:shadow-md transition-all duration-200 group"
      >
        <!-- Cover area -->
        <div class="h-36 bg-gradient-to-br from-indigo-50 to-violet-50 relative flex items-center justify-center">
          <BuildingLibraryIcon class="h-16 w-16 text-indigo-200 group-hover:text-indigo-300 transition-colors duration-200" />
          <div class="absolute top-3 right-3">
            <span :class="statusBadgeClass(rp.status)">{{ rp.status }}</span>
          </div>
        </div>

        <!-- Content -->
        <div class="p-5 space-y-3">
          <h3 class="text-base font-semibold text-slate-900 truncate group-hover:text-indigo-600 transition-colors duration-200">
            {{ rp.title }}
          </h3>

          <p class="text-sm text-slate-500 line-clamp-2 leading-relaxed">
            {{ getScenarioSnippet(rp.scenario_id) }}
          </p>

          <div class="flex items-center gap-4 text-xs text-slate-500">
            <span class="flex items-center gap-1">
              <AcademicCapIcon class="h-3.5 w-3.5" />
              {{ getCoachTitle(rp.coach_id) }}
            </span>
            <span class="flex items-center gap-1">
              <UserCircleIcon class="h-3.5 w-3.5" />
              {{ getCharacterName(rp.character_id) }}
            </span>
          </div>

          <!-- Tags -->
          <div v-if="rp.tags && rp.tags.length > 0" class="flex flex-wrap gap-1.5">
            <span
              v-for="tag in rp.tags.slice(0, 3)"
              :key="tag"
              class="inline-flex items-center rounded-md bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-inset ring-slate-200"
            >
              {{ tag }}
            </span>
            <span
              v-if="rp.tags.length > 3"
              class="inline-flex items-center rounded-md bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-400"
            >
              +{{ rp.tags.length - 3 }}
            </span>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-2 pt-2 border-t border-slate-100">
            <button
              @click.stop="router.push(`/role-plays/${rp.id}/preview`)"
              class="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-all duration-200"
            >
              <EyeIcon class="h-3.5 w-3.5" />
              Preview
            </button>
            <button
              @click.stop="router.push(`/scenarios/${rp.scenario_id}/edit`)"
              class="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-indigo-600 hover:bg-indigo-50 transition-all duration-200"
            >
              <PencilSquareIcon class="h-3.5 w-3.5" />
              Edit
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
