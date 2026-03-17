<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthoringStore } from '../../stores/authoring'
import { composeSystemPrompt } from '../../lib/promptComposer'
import CoachCard from '../../components/CoachCard.vue'
import CharacterCard from '../../components/CharacterCard.vue'
import ScenarioCard from '../../components/ScenarioCard.vue'
import {
  ArrowLeftIcon,
  EyeIcon,
  MicrophoneIcon,
  CheckIcon,
  ChevronDownIcon,
  ClipboardDocumentCheckIcon,
  CodeBracketIcon,
} from '@heroicons/vue/24/outline'

const route = useRoute()
const router = useRouter()
const store = useAuthoringStore()

const loading = ref(true)
const publishing = ref(false)
const promptExpanded = ref(false)

const rolePlay = ref(null)
const coach = ref(null)
const character = ref(null)
const scenario = ref(null)
const evaluation = ref(null)

const composedPrompt = computed(() => {
  if (!coach.value || !character.value || !scenario.value) return ''
  return composeSystemPrompt(coach.value, character.value, scenario.value)
})

onMounted(async () => {
  try {
    const rp = await store.fetchRolePlay(route.params.id)
    rolePlay.value = rp

    const [c, ch, s] = await Promise.all([
      store.fetchCoach(rp.coach_id),
      store.fetchCharacter(rp.character_id),
      store.fetchScenario(rp.scenario_id),
    ])
    coach.value = c
    character.value = ch
    scenario.value = s

    if (rp.evaluation_guidance_id) {
      evaluation.value = await store.fetchEvaluationGuidance(rp.evaluation_guidance_id)
    }
  } catch {
    // Error handled
  } finally {
    loading.value = false
  }
})

async function handlePublish() {
  publishing.value = true
  try {
    await store.publishRolePlay(route.params.id)
    rolePlay.value = { ...rolePlay.value, status: 'published' }
  } catch {
    // Error handled
  } finally {
    publishing.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-8">
    <!-- Header -->
    <div class="flex items-center gap-4">
      <button
        @click="router.push('/')"
        class="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all duration-200"
      >
        <ArrowLeftIcon class="h-5 w-5" />
      </button>
      <div class="flex-1">
        <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Preview Role Play</h1>
        <p class="mt-1 text-sm text-slate-500">
          Review all components before publishing or testing.
        </p>
      </div>
      <div class="flex items-center gap-3">
        <button
          v-if="rolePlay"
          @click="router.push(`/role-plays/${rolePlay.id}/play`)"
          class="btn-secondary"
        >
          <MicrophoneIcon class="h-4 w-4" />
          Test Conversation
        </button>
        <button
          v-if="rolePlay?.status !== 'published'"
          @click="handlePublish"
          :disabled="publishing"
          class="btn-success"
        >
          <CheckIcon class="h-4 w-4" />
          {{ publishing ? 'Publishing...' : 'Publish' }}
        </button>
        <span v-else class="badge-emerald">
          <CheckIcon class="h-3 w-3 mr-1" />
          Published
        </span>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-6">
      <div v-for="i in 4" :key="i" class="card p-6">
        <div class="space-y-3">
          <div class="skeleton h-6 w-1/3" />
          <div class="skeleton h-4 w-full" />
          <div class="skeleton h-4 w-2/3" />
        </div>
      </div>
    </div>

    <template v-else-if="rolePlay">
      <!-- Role Play Header Card -->
      <div class="card p-6">
        <div class="flex items-start justify-between">
          <div>
            <div class="flex items-center gap-3 mb-2">
              <h2 class="text-xl font-bold text-slate-900">{{ rolePlay.title }}</h2>
              <span
                :class="[
                  rolePlay.status === 'published' ? 'badge-emerald' :
                  rolePlay.status === 'archived' ? 'badge-amber' : 'badge-slate'
                ]"
              >
                {{ rolePlay.status }}
              </span>
            </div>
            <div class="flex flex-wrap gap-1.5 mt-2">
              <span
                v-for="tag in (rolePlay.tags || [])"
                :key="tag"
                class="inline-flex items-center rounded-md bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200"
              >
                {{ tag }}
              </span>
            </div>
          </div>
          <EyeIcon class="h-8 w-8 text-slate-300" />
        </div>
      </div>

      <!-- Components Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div v-if="coach">
          <h3 class="text-xs font-medium text-slate-500 uppercase tracking-wide mb-3">Coach</h3>
          <CoachCard :coach="coach" @select="router.push(`/coaches/${coach.id}/edit`)" />
        </div>
        <div v-if="character">
          <h3 class="text-xs font-medium text-slate-500 uppercase tracking-wide mb-3">Character</h3>
          <CharacterCard :character="character" @select="router.push(`/characters/${character.id}/edit`)" />
        </div>
        <div v-if="scenario">
          <h3 class="text-xs font-medium text-slate-500 uppercase tracking-wide mb-3">Scenario</h3>
          <ScenarioCard :scenario="scenario" @select="router.push(`/scenarios/${scenario.id}/edit`)" />
        </div>
        <div v-if="evaluation">
          <h3 class="text-xs font-medium text-slate-500 uppercase tracking-wide mb-3">Evaluation</h3>
          <div class="card p-5 hover:ring-indigo-300 hover:shadow-sm cursor-pointer transition-all duration-200"
               @click="router.push(`/evaluations/${evaluation.id}/edit`)">
            <div class="flex items-start gap-3">
              <div class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-emerald-50">
                <ClipboardDocumentCheckIcon class="h-5 w-5 text-emerald-600" />
              </div>
              <div class="min-w-0 flex-1">
                <h4 class="text-sm font-semibold text-slate-900">{{ evaluation.mode }}</h4>
                <p class="mt-1 text-xs text-slate-500 line-clamp-2">
                  {{ evaluation.freeform_prompt }}
                </p>
                <div v-if="evaluation.generated_criteria?.length" class="mt-2 flex flex-wrap gap-1">
                  <span
                    v-for="c in evaluation.generated_criteria.slice(0, 3)"
                    :key="c"
                    class="badge-slate"
                  >
                    {{ c }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Composed Prompt Preview -->
      <div class="card overflow-hidden">
        <button
          type="button"
          @click="promptExpanded = !promptExpanded"
          class="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors duration-200"
        >
          <div class="flex items-center gap-3">
            <CodeBracketIcon class="h-5 w-5 text-slate-400" />
            <span class="text-sm font-semibold text-slate-900">Composed System Prompt</span>
          </div>
          <ChevronDownIcon
            :class="['h-4 w-4 text-slate-400 transition-transform duration-200', promptExpanded && 'rotate-180']"
          />
        </button>
        <transition
          enter-active-class="transition-all duration-300 ease-out"
          enter-from-class="max-h-0 opacity-0"
          enter-to-class="max-h-[2000px] opacity-100"
          leave-active-class="transition-all duration-200 ease-in"
          leave-from-class="max-h-[2000px] opacity-100"
          leave-to-class="max-h-0 opacity-0"
        >
          <div v-if="promptExpanded" class="overflow-hidden border-t border-slate-100">
            <pre class="p-5 text-xs text-slate-700 leading-relaxed whitespace-pre-wrap font-mono bg-slate-50 max-h-96 overflow-y-auto">{{ composedPrompt }}</pre>
          </div>
        </transition>
      </div>
    </template>
  </div>
</template>
