<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthoringStore } from '../../stores/authoring'
import CoachCard from '../../components/CoachCard.vue'
import CharacterCard from '../../components/CharacterCard.vue'
import ScenarioCard from '../../components/ScenarioCard.vue'
import {
  AcademicCapIcon,
  UserCircleIcon,
  BookOpenIcon,
  PlayIcon,
  CheckIcon,
  XMarkIcon,
  ArrowLeftIcon,
} from '@heroicons/vue/24/outline'

const router = useRouter()
const store = useAuthoringStore()

const selectedCoach = ref(null)
const selectedCharacter = ref(null)
const selectedScenario = ref(null)
const rolePlayTitle = ref('')
const creating = ref(false)
const error = ref(null)

onMounted(() => {
  store.fetchAll()
})

const allSelected = computed(
  () => selectedCoach.value && selectedCharacter.value && selectedScenario.value
)

const autoTitle = computed(() => {
  if (!selectedCharacter.value && !selectedScenario.value) return ''
  const parts = []
  if (selectedScenario.value) parts.push(selectedScenario.value.title)
  if (selectedCharacter.value) parts.push(`with ${selectedCharacter.value.name}`)
  return parts.join(' ')
})

function selectCoach(coach) {
  selectedCoach.value = selectedCoach.value?.id === coach.id ? null : coach
}

function selectCharacter(character) {
  selectedCharacter.value = selectedCharacter.value?.id === character.id ? null : character
}

function selectScenario(scenario) {
  selectedScenario.value = selectedScenario.value?.id === scenario.id ? null : scenario
}

async function createRolePlay() {
  if (!allSelected.value) return

  creating.value = true
  error.value = null

  try {
    const title = rolePlayTitle.value.trim() || autoTitle.value || 'Untitled Role Play'
    const rp = await store.createRolePlay({
      title,
      coach_id: selectedCoach.value.id,
      character_id: selectedCharacter.value.id,
      scenario_id: selectedScenario.value.id,
    })
    router.push(`/role-plays/${rp.id}/preview`)
  } catch (e) {
    error.value = e.message || 'Failed to create role play'
  } finally {
    creating.value = false
  }
}
</script>

<template>
  <div class="space-y-8">
    <!-- Header -->
    <div class="flex items-center gap-4">
      <button
        @click="router.push('/create')"
        class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors duration-200"
      >
        <ArrowLeftIcon class="h-5 w-5" />
      </button>
      <div>
        <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Build from Library</h1>
        <p class="mt-1 text-sm text-slate-500">
          Pick one coach, one character, and one scenario to assemble a role play.
        </p>
      </div>
    </div>

    <!-- Selection summary bar -->
    <div class="card p-4">
      <div class="flex items-center gap-3 flex-wrap">
        <!-- Coach slot -->
        <div
          :class="[
            'flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors duration-200',
            selectedCoach
              ? 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200'
              : 'bg-slate-50 text-slate-400 ring-1 ring-inset ring-slate-200',
          ]"
        >
          <AcademicCapIcon class="h-4 w-4 flex-shrink-0" />
          <span class="font-medium truncate max-w-[150px]">
            {{ selectedCoach?.title || 'Coach' }}
          </span>
          <button
            v-if="selectedCoach"
            @click="selectedCoach = null"
            class="ml-1 rounded-full p-0.5 hover:bg-indigo-100 transition-colors duration-200"
          >
            <XMarkIcon class="h-3.5 w-3.5" />
          </button>
        </div>

        <span class="text-lg font-light text-slate-300">+</span>

        <!-- Character slot -->
        <div
          :class="[
            'flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors duration-200',
            selectedCharacter
              ? 'bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200'
              : 'bg-slate-50 text-slate-400 ring-1 ring-inset ring-slate-200',
          ]"
        >
          <UserCircleIcon class="h-4 w-4 flex-shrink-0" />
          <span class="font-medium truncate max-w-[150px]">
            {{ selectedCharacter?.name || 'Character' }}
          </span>
          <button
            v-if="selectedCharacter"
            @click="selectedCharacter = null"
            class="ml-1 rounded-full p-0.5 hover:bg-violet-100 transition-colors duration-200"
          >
            <XMarkIcon class="h-3.5 w-3.5" />
          </button>
        </div>

        <span class="text-lg font-light text-slate-300">+</span>

        <!-- Scenario slot -->
        <div
          :class="[
            'flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors duration-200',
            selectedScenario
              ? 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200'
              : 'bg-slate-50 text-slate-400 ring-1 ring-inset ring-slate-200',
          ]"
        >
          <BookOpenIcon class="h-4 w-4 flex-shrink-0" />
          <span class="font-medium truncate max-w-[150px]">
            {{ selectedScenario?.title || 'Scenario' }}
          </span>
          <button
            v-if="selectedScenario"
            @click="selectedScenario = null"
            class="ml-1 rounded-full p-0.5 hover:bg-amber-100 transition-colors duration-200"
          >
            <XMarkIcon class="h-3.5 w-3.5" />
          </button>
        </div>

        <span class="text-lg font-light text-slate-300">=</span>

        <!-- Result slot -->
        <div
          :class="[
            'flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors duration-200',
            allSelected
              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
              : 'bg-slate-50 text-slate-400 ring-1 ring-inset ring-slate-200',
          ]"
        >
          <PlayIcon class="h-4 w-4 flex-shrink-0" />
          <span class="font-medium">Role Play</span>
          <CheckIcon v-if="allSelected" class="h-4 w-4 text-emerald-600" />
        </div>
      </div>
    </div>

    <!-- Create section (appears when all selected) -->
    <transition
      enter-active-class="transition-all duration-300 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-all duration-200 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div v-if="allSelected" class="card p-5">
        <div class="flex flex-col sm:flex-row items-start sm:items-end gap-4">
          <div class="flex-1 w-full">
            <label class="form-label">Role Play Title</label>
            <input
              v-model="rolePlayTitle"
              type="text"
              class="form-input"
              :placeholder="autoTitle || 'Enter a title...'"
            />
          </div>
          <button
            @click="createRolePlay"
            :disabled="creating"
            class="btn-primary flex-shrink-0"
          >
            <PlayIcon v-if="!creating" class="h-4 w-4" />
            <svg v-else class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            {{ creating ? 'Creating...' : 'Create Role Play' }}
          </button>
        </div>
        <p v-if="error" class="form-error mt-2">{{ error }}</p>
      </div>
    </transition>

    <!-- Loading -->
    <div v-if="store.loading" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div v-for="i in 3" :key="i" class="space-y-3">
        <div class="skeleton h-6 w-24" />
        <div v-for="j in 3" :key="j" class="card p-5">
          <div class="flex items-start gap-3">
            <div class="skeleton h-10 w-10 rounded-lg" />
            <div class="flex-1 space-y-2">
              <div class="skeleton h-4 w-2/3" />
              <div class="skeleton h-3 w-full" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Three-column picker -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Coaches -->
      <div>
        <h2 class="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3">
          <AcademicCapIcon class="h-4 w-4 text-indigo-600" />
          Coaches
          <span class="text-slate-400 font-normal">({{ store.coaches.length }})</span>
        </h2>
        <div class="space-y-3">
          <div
            v-for="coach in store.coaches"
            :key="coach.id"
            :class="[
              'rounded-xl transition-all duration-200',
              selectedCoach?.id === coach.id
                ? 'ring-2 ring-indigo-500 shadow-md'
                : '',
            ]"
          >
            <CoachCard :coach="coach" @select="selectCoach" />
          </div>
          <p
            v-if="store.coaches.length === 0"
            class="text-sm text-slate-400 text-center py-6"
          >
            No coaches yet.
          </p>
        </div>
      </div>

      <!-- Characters -->
      <div>
        <h2 class="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3">
          <UserCircleIcon class="h-4 w-4 text-violet-600" />
          Characters
          <span class="text-slate-400 font-normal">({{ store.characters.length }})</span>
        </h2>
        <div class="space-y-3">
          <div
            v-for="character in store.characters"
            :key="character.id"
            :class="[
              'rounded-xl transition-all duration-200',
              selectedCharacter?.id === character.id
                ? 'ring-2 ring-violet-500 shadow-md'
                : '',
            ]"
          >
            <CharacterCard :character="character" @select="selectCharacter" />
          </div>
          <p
            v-if="store.characters.length === 0"
            class="text-sm text-slate-400 text-center py-6"
          >
            No characters yet.
          </p>
        </div>
      </div>

      <!-- Scenarios -->
      <div>
        <h2 class="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3">
          <BookOpenIcon class="h-4 w-4 text-amber-600" />
          Scenarios
          <span class="text-slate-400 font-normal">({{ store.scenarios.length }})</span>
        </h2>
        <div class="space-y-3">
          <div
            v-for="scenario in store.scenarios"
            :key="scenario.id"
            :class="[
              'rounded-xl transition-all duration-200',
              selectedScenario?.id === scenario.id
                ? 'ring-2 ring-amber-500 shadow-md'
                : '',
            ]"
          >
            <ScenarioCard :scenario="scenario" @select="selectScenario" />
          </div>
          <p
            v-if="store.scenarios.length === 0"
            class="text-sm text-slate-400 text-center py-6"
          >
            No scenarios yet.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
