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
  AcademicCapIcon,
  UserCircleIcon,
  FunnelIcon,
  PlayIcon,
  ArrowRightIcon,
  DocumentTextIcon,
  WrenchScrewdriverIcon,
  SparklesIcon,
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

// Deterministic accent colors so each card looks different
const accents = [
  { avatar: 'bg-rose-600', ring: 'ring-rose-200', light: 'bg-rose-50' },
  { avatar: 'bg-teal-600', ring: 'ring-teal-200', light: 'bg-teal-50' },
  { avatar: 'bg-amber-600', ring: 'ring-amber-200', light: 'bg-amber-50' },
  { avatar: 'bg-violet-600', ring: 'ring-violet-200', light: 'bg-violet-50' },
  { avatar: 'bg-sky-600', ring: 'ring-sky-200', light: 'bg-sky-50' },
  { avatar: 'bg-fuchsia-600', ring: 'ring-fuchsia-200', light: 'bg-fuchsia-50' },
]

function getAccent(index) {
  return accents[index % accents.length]
}

function getInitial(name) {
  return (name || '?')[0].toUpperCase()
}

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

function getCoach(id) {
  return store.getCoachById(id)
}

function getCharacter(id) {
  return store.getCharacterById(id)
}

function getScenario(id) {
  return store.getScenarioById(id)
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

function statusBorderClass(status) {
  switch (status) {
    case 'published':
      return 'border-l-emerald-500'
    case 'archived':
      return 'border-l-amber-500'
    default:
      return 'border-l-slate-300'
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
          {{ store.rolePlays.length }} scenario{{ store.rolePlays.length !== 1 ? 's' : '' }} built from coaches, characters, and scenarios.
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
    <div v-if="store.loading" class="space-y-4">
      <div v-for="i in 4" :key="i" class="card p-5">
        <div class="flex items-start gap-4">
          <div class="flex -space-x-2">
            <div class="skeleton h-10 w-10 rounded-full" />
            <div class="skeleton h-10 w-10 rounded-full" />
          </div>
          <div class="flex-1 space-y-2">
            <div class="skeleton h-5 w-2/3" />
            <div class="skeleton h-4 w-full" />
            <div class="skeleton h-3 w-1/2" />
          </div>
        </div>
      </div>
    </div>

    <!-- First-use welcome -->
    <div
      v-else-if="filteredRolePlays.length === 0 && !searchQuery && statusFilter === 'all'"
      class="py-8"
    >
      <!-- Concept explainer -->
      <div class="text-center mb-10">
        <h2 class="text-xl font-bold text-slate-900 tracking-tight">Build your first role play</h2>
        <p class="mt-2 text-sm text-slate-500 max-w-md mx-auto">
          Combine three building blocks into a voice practice scenario that AI brings to life.
        </p>
      </div>

      <!-- Formula: Coach + Character + Scenario -->
      <div class="flex items-center justify-center gap-3 mb-10">
        <div class="flex flex-col items-center gap-1.5">
          <div class="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100">
            <AcademicCapIcon class="h-5 w-5 text-indigo-600" />
          </div>
          <span class="text-xs font-medium text-slate-600">Coach</span>
        </div>
        <span class="text-lg font-light text-slate-300 mt-[-18px]">+</span>
        <div class="flex flex-col items-center gap-1.5">
          <div class="flex h-11 w-11 items-center justify-center rounded-full bg-violet-100">
            <UserCircleIcon class="h-5 w-5 text-violet-600" />
          </div>
          <span class="text-xs font-medium text-slate-600">Character</span>
        </div>
        <span class="text-lg font-light text-slate-300 mt-[-18px]">+</span>
        <div class="flex flex-col items-center gap-1.5">
          <div class="flex h-11 w-11 items-center justify-center rounded-full bg-amber-100">
            <BuildingLibraryIcon class="h-5 w-5 text-amber-600" />
          </div>
          <span class="text-xs font-medium text-slate-600">Scenario</span>
        </div>
        <span class="text-lg font-light text-slate-300 mt-[-18px]">=</span>
        <div class="flex flex-col items-center gap-1.5">
          <div class="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100">
            <PlayIcon class="h-5 w-5 text-emerald-600" />
          </div>
          <span class="text-xs font-medium text-slate-600">Role Play</span>
        </div>
      </div>

      <!-- Two paths -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto">
        <button
          @click="router.push('/create/from-docs')"
          class="card p-5 text-left group cursor-pointer hover:shadow-md hover:ring-indigo-300 transition-all duration-200"
        >
          <div class="flex items-start gap-3">
            <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 flex-shrink-0">
              <SparklesIcon class="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <p class="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors duration-200">Start from documents</p>
              <p class="mt-0.5 text-xs text-slate-500 leading-relaxed">Paste or upload content and AI generates all three building blocks.</p>
            </div>
          </div>
        </button>

        <button
          @click="router.push('/create/from-library')"
          class="card p-5 text-left group cursor-pointer hover:shadow-md hover:ring-slate-300 transition-all duration-200"
        >
          <div class="flex items-start gap-3">
            <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 flex-shrink-0">
              <WrenchScrewdriverIcon class="h-5 w-5 text-slate-600" />
            </div>
            <div>
              <p class="text-sm font-semibold text-slate-900 group-hover:text-slate-700 transition-colors duration-200">Build manually</p>
              <p class="mt-0.5 text-xs text-slate-500 leading-relaxed">Create each building block yourself for full control.</p>
            </div>
          </div>
        </button>
      </div>
    </div>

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

    <!-- Role Play List -->
    <div v-else class="space-y-3">
      <div
        v-for="(rp, index) in filteredRolePlays"
        :key="rp.id"
        :class="[
          'card overflow-hidden border-l-4 hover:shadow-md transition-all duration-200 group cursor-pointer',
          statusBorderClass(rp.status),
        ]"
        @click="router.push(`/role-plays/${rp.id}/preview`)"
      >
        <div class="p-5">
          <div class="flex items-start gap-4">
            <!-- Coach + Character avatar stack -->
            <div class="flex -space-x-2.5 flex-shrink-0 pt-0.5">
              <div
                :class="[
                  'flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white ring-2 ring-white',
                  getAccent(index).avatar,
                ]"
                :title="'Coach: ' + (getCoach(rp.coach_id)?.title || 'Unknown')"
              >
                {{ getInitial(getCoach(rp.coach_id)?.title) }}
              </div>
              <div
                :class="[
                  'flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white ring-2 ring-white',
                  getAccent(index + 3).avatar,
                ]"
                :title="'Character: ' + (getCharacter(rp.character_id)?.name || 'Unknown')"
              >
                {{ getInitial(getCharacter(rp.character_id)?.name) }}
              </div>
            </div>

            <!-- Content -->
            <div class="min-w-0 flex-1">
              <div class="flex items-start justify-between gap-3">
                <h3 class="text-base font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors duration-200 truncate">
                  {{ rp.title }}
                </h3>
                <span :class="['flex-shrink-0', statusBadgeClass(rp.status)]">{{ rp.status }}</span>
              </div>

              <!-- Scenario objective -->
              <p class="mt-1 text-sm text-slate-500 line-clamp-1 leading-relaxed">
                {{ getScenario(rp.scenario_id)?.objective || getScenario(rp.scenario_id)?.situation || 'No scenario description' }}
              </p>

              <!-- Formula: Coach + Character + Scenario -->
              <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                <span class="inline-flex items-center gap-1.5">
                  <AcademicCapIcon class="h-3.5 w-3.5 text-slate-400" />
                  <span class="font-medium text-slate-700">{{ getCoach(rp.coach_id)?.title || 'Unknown' }}</span>
                </span>
                <span class="text-slate-300" aria-hidden="true">+</span>
                <span class="inline-flex items-center gap-1.5">
                  <UserCircleIcon class="h-3.5 w-3.5 text-slate-400" />
                  <span class="font-medium text-slate-700">{{ getCharacter(rp.character_id)?.name || 'Unknown' }}</span>
                </span>
                <span v-if="rp.industry" class="text-slate-300" aria-hidden="true">&middot;</span>
                <span v-if="rp.industry" class="text-slate-500">{{ rp.industry }}</span>
              </div>

              <!-- Tags + Actions row -->
              <div class="mt-3 flex items-center justify-between gap-4">
                <div v-if="rp.tags && rp.tags.length > 0" class="flex flex-wrap gap-1.5 min-w-0">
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
                <div v-else />

                <!-- Actions -->
                <div class="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button
                    @click.stop="router.push(`/role-plays/${rp.id}/play`)"
                    class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50 transition-colors duration-200"
                    title="Launch"
                  >
                    <PlayIcon class="h-3.5 w-3.5" />
                    Launch
                  </button>
                  <button
                    @click.stop="router.push(`/scenarios/${rp.scenario_id}/edit`)"
                    class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors duration-200"
                    title="Edit"
                  >
                    <PencilSquareIcon class="h-3.5 w-3.5" />
                    Edit
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
