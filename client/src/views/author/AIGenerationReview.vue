<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthoringStore } from '../../stores/authoring'
import {
  AcademicCapIcon,
  UserCircleIcon,
  BookOpenIcon,
  ClipboardDocumentCheckIcon,
  CheckIcon,
  PencilSquareIcon,
  ArrowLeftIcon,
  SparklesIcon,
  InformationCircleIcon,
} from '@heroicons/vue/24/outline'

const router = useRouter()
const store = useAuthoringStore()

const accepted = ref({
  coach: false,
  character: false,
  scenario: false,
  evaluation: false,
})

const publishing = ref(false)

const generated = computed(() => store.generatedContent)

const allAccepted = computed(() =>
  Object.values(accepted.value).every(Boolean)
)

onMounted(() => {
  if (!store.generatedContent) {
    router.push('/create/from-docs')
  }
})

function toggleAccept(key) {
  accepted.value[key] = !accepted.value[key]
}

async function handlePublish() {
  if (!generated.value) return
  publishing.value = true

  try {
    const coach = await store.createCoach(generated.value.coach)
    const character = await store.createCharacter(generated.value.character)
    const scenario = await store.createScenario(generated.value.scenario)

    let evaluationGuidanceId = null
    if (generated.value.evaluation) {
      const evalGuidance = await store.createEvaluationGuidance(generated.value.evaluation)
      evaluationGuidanceId = evalGuidance.id
    }

    const rolePlay = await store.createRolePlay({
      title: generated.value.scenario?.title || 'New Role Play',
      coach_id: coach.id,
      character_id: character.id,
      scenario_id: scenario.id,
      evaluation_guidance_id: evaluationGuidanceId,
      status: 'draft',
      tags: [],
    })

    store.clearGeneratedContent()
    router.push(`/role-plays/${rolePlay.id}/preview`)
  } catch {
    // Error handled by store
  } finally {
    publishing.value = false
  }
}

const cards = computed(() => [
  {
    key: 'coach',
    title: 'Coach',
    icon: AcademicCapIcon,
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
    data: generated.value?.coach,
    fields: [
      { label: 'Title', value: generated.value?.coach?.title },
      { label: 'Style', value: generated.value?.coach?.coaching_style || generated.value?.coach?.coachingStyle },
      { label: 'Tone', value: generated.value?.coach?.tone },
      { label: 'Strictness', value: generated.value?.coach?.strictness },
    ],
    editRoute: null,
  },
  {
    key: 'character',
    title: 'Character',
    icon: UserCircleIcon,
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet-600',
    data: generated.value?.character,
    fields: [
      { label: 'Name', value: generated.value?.character?.name },
      { label: 'Role', value: generated.value?.character?.role },
      { label: 'Personality', value: generated.value?.character?.personality },
      { label: 'Emotional Baseline', value: generated.value?.character?.emotional_baseline || generated.value?.character?.emotionalBaseline },
    ],
    editRoute: null,
  },
  {
    key: 'scenario',
    title: 'Scenario',
    icon: BookOpenIcon,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    data: generated.value?.scenario,
    fields: [
      { label: 'Title', value: generated.value?.scenario?.title },
      { label: 'Category', value: generated.value?.scenario?.category },
      { label: 'Objective', value: generated.value?.scenario?.objective },
      { label: 'Difficulty', value: generated.value?.scenario?.difficulty },
    ],
    editRoute: null,
  },
  {
    key: 'evaluation',
    title: 'Evaluation',
    icon: ClipboardDocumentCheckIcon,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    data: generated.value?.evaluation,
    fields: [
      { label: 'Mode', value: generated.value?.evaluation?.mode },
      { label: 'Criteria', value: generated.value?.evaluation?.generated_criteria?.join(', ') || generated.value?.evaluation?.generatedCriteria?.join(', ') },
    ],
    editRoute: null,
  },
])
</script>

<template>
  <div class="mx-auto max-w-5xl space-y-8">
    <!-- Header -->
    <div class="flex items-center gap-4">
      <button
        @click="router.push('/create/from-docs')"
        class="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all duration-200"
      >
        <ArrowLeftIcon class="h-5 w-5" />
      </button>
      <div>
        <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Review Generated Content</h1>
        <p class="mt-1 text-sm text-slate-500">
          Review and accept each component before publishing your role play.
        </p>
      </div>
    </div>

    <!-- Match suggestion banner -->
    <div v-if="generated?.matches?.length" class="rounded-xl bg-indigo-50 p-4 ring-1 ring-inset ring-indigo-200">
      <div class="flex items-start gap-3">
        <InformationCircleIcon class="h-5 w-5 text-indigo-600 mt-0.5 flex-shrink-0" />
        <div>
          <p class="text-sm font-medium text-indigo-900">Similar items found in your library</p>
          <ul class="mt-1 space-y-1">
            <li
              v-for="match in generated.matches"
              :key="match.id"
              class="text-sm text-indigo-700"
            >
              {{ match.type }}: "{{ match.title }}" --
              <button class="font-medium underline hover:no-underline">Use existing</button>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Cards Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div
        v-for="card in cards"
        :key="card.key"
        :class="[
          'card overflow-hidden transition-all duration-200',
          accepted[card.key] && 'ring-emerald-300',
        ]"
      >
        <!-- Card Header -->
        <div class="flex items-center justify-between p-5 border-b border-slate-100">
          <div class="flex items-center gap-3">
            <div :class="['flex h-9 w-9 items-center justify-center rounded-lg', card.iconBg]">
              <component :is="card.icon" :class="['h-5 w-5', card.iconColor]" />
            </div>
            <h3 class="text-base font-semibold text-slate-900">{{ card.title }}</h3>
          </div>
          <div v-if="accepted[card.key]" class="badge-emerald">
            <CheckIcon class="h-3 w-3 mr-1" />
            Accepted
          </div>
        </div>

        <!-- Card Body -->
        <div class="p-5 space-y-3">
          <div v-if="!card.data" class="text-sm text-slate-400 italic">
            No data generated for this component.
          </div>
          <template v-else>
            <div v-for="field in card.fields" :key="field.label">
              <p class="text-xs font-medium text-slate-500 uppercase tracking-wide">{{ field.label }}</p>
              <p class="text-sm text-slate-900 mt-0.5 line-clamp-3">{{ field.value || 'Not set' }}</p>
            </div>
          </template>
        </div>

        <!-- Card Actions -->
        <div class="flex items-center gap-2 p-4 border-t border-slate-100 bg-slate-50">
          <button
            v-if="card.data"
            @click="toggleAccept(card.key)"
            :class="[
              'flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200',
              accepted[card.key]
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50',
            ]"
          >
            <CheckIcon class="h-4 w-4" />
            {{ accepted[card.key] ? 'Accepted' : 'Accept' }}
          </button>
          <button
            v-if="card.data"
            class="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 bg-white ring-1 ring-slate-300 hover:bg-slate-50 transition-all duration-200"
          >
            <PencilSquareIcon class="h-4 w-4" />
            Edit
          </button>
        </div>
      </div>
    </div>

    <!-- Publish Button -->
    <div class="flex items-center justify-between pt-4 border-t border-slate-200">
      <p class="text-sm text-slate-500">
        {{ Object.values(accepted).filter(Boolean).length }} of {{ Object.keys(accepted).length }} components accepted
      </p>
      <button
        @click="handlePublish"
        :disabled="!allAccepted || publishing"
        class="btn-success text-base px-8 py-3"
      >
        <template v-if="publishing">
          <SparklesIcon class="h-5 w-5 animate-spin" />
          Creating Role Play...
        </template>
        <template v-else>
          <CheckIcon class="h-5 w-5" />
          Publish Role Play
        </template>
      </button>
    </div>
  </div>
</template>
