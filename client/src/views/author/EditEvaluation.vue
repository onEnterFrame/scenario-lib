<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthoringStore } from '../../stores/authoring'
import { api } from '../../composables/useApi'
import PromptQaIndicator from '../../components/PromptQaIndicator.vue'
import { ArrowLeftIcon, PlusIcon, XMarkIcon } from '@heroicons/vue/24/outline'

const route = useRoute()
const router = useRouter()
const store = useAuthoringStore()

const saving = ref(false)
const errors = ref({})
const qaLoading = ref(false)
const qaResult = ref(null)
let qaDebounceTimer = null

const form = ref({
  mode: 'score_feedback',
  freeform_prompt: '',
  generated_criteria: [],
  scoring_scale: { type: 'numeric', min: 0, max: 10 },
  output_schema_version: '1.0',
})

const newCriterion = ref('')

const modeOptions = [
  {
    value: 'none',
    label: 'None',
    description: 'No evaluation after the session. Learner gets no feedback.',
  },
  {
    value: 'feedback_only',
    label: 'Feedback Only',
    description: 'Qualitative feedback without scores. Good for open-ended practice.',
  },
  {
    value: 'score_feedback',
    label: 'Score + Feedback',
    description: 'Numeric scores per criterion with detailed feedback. Most comprehensive.',
  },
  {
    value: 'pass_fail_feedback',
    label: 'Pass/Fail + Feedback',
    description: 'Binary pass/fail result with explanation. Good for compliance scenarios.',
  },
]

const scaleTypes = [
  { value: 'numeric', label: 'Numeric (0-10)' },
  { value: 'percentage', label: 'Percentage (0-100)' },
  { value: 'likert', label: 'Likert (1-5)' },
]

onMounted(async () => {
  const id = route.params.id
  if (id && id !== 'new') {
    try {
      const evaluation = await store.fetchEvaluationGuidance(id)
      Object.assign(form.value, evaluation)
    } catch {
      router.push('/')
    }
  }
})

onUnmounted(() => {
  if (qaDebounceTimer) clearTimeout(qaDebounceTimer)
})

watch(() => form.value.freeform_prompt, (newVal) => {
  if (qaDebounceTimer) clearTimeout(qaDebounceTimer)
  if (newVal.trim().length < 20) {
    qaResult.value = null
    return
  }
  qaLoading.value = true
  qaDebounceTimer = setTimeout(async () => {
    try {
      qaResult.value = await api.post('prompt-qa/review', {
        prompt: newVal,
        mode: form.value.mode,
      })
    } catch {
      qaResult.value = null
    } finally {
      qaLoading.value = false
    }
  }, 1500)
})

function addCriterion() {
  const value = newCriterion.value.trim()
  if (value && !form.value.generated_criteria.includes(value)) {
    form.value.generated_criteria.push(value)
  }
  newCriterion.value = ''
}

function removeCriterion(index) {
  form.value.generated_criteria.splice(index, 1)
}

function handleScaleTypeChange(type) {
  const scales = {
    numeric: { type: 'numeric', min: 0, max: 10 },
    percentage: { type: 'percentage', min: 0, max: 100 },
    likert: { type: 'likert', min: 1, max: 5 },
  }
  form.value.scoring_scale = scales[type] || scales.numeric
}

function validate() {
  const errs = {}
  if (!form.value.mode) errs.mode = 'Mode is required'
  if (form.value.mode !== 'none' && !form.value.freeform_prompt.trim()) {
    errs.freeform_prompt = 'Evaluation prompt is required'
  }
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function handleSave() {
  if (!validate()) return
  saving.value = true
  try {
    const id = route.params.id
    if (id && id !== 'new') {
      await store.updateEvaluationGuidance(id, form.value)
    } else {
      await store.createEvaluationGuidance(form.value)
    }
    router.push('/')
  } catch {
    // Error handled by store
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-8">
    <!-- Header -->
    <div class="flex items-center gap-4">
      <button
        @click="router.back()"
        class="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all duration-200"
      >
        <ArrowLeftIcon class="h-5 w-5" />
      </button>
      <div>
        <h1 class="text-2xl font-bold text-slate-900 tracking-tight">
          {{ route.params.id === 'new' ? 'Create Evaluation' : 'Edit Evaluation' }}
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          Configure how learner performance will be assessed.
        </p>
      </div>
    </div>

    <form @submit.prevent="handleSave" class="space-y-6">
      <!-- Evaluation Mode -->
      <div class="card p-6 space-y-5">
        <h2 class="text-base font-semibold text-slate-900">Evaluation Mode</h2>

        <div class="space-y-3">
          <label
            v-for="opt in modeOptions"
            :key="opt.value"
            :class="[
              'flex cursor-pointer rounded-lg p-4 ring-1 ring-inset transition-all duration-200',
              form.mode === opt.value
                ? 'bg-indigo-50 ring-indigo-300'
                : 'bg-white ring-slate-200 hover:ring-slate-300',
            ]"
          >
            <input v-model="form.mode" type="radio" :value="opt.value" class="sr-only" />
            <div class="flex items-start gap-3">
              <div
                :class="[
                  'mt-0.5 h-4 w-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors duration-200',
                  form.mode === opt.value ? 'border-indigo-600' : 'border-slate-300',
                ]"
              >
                <div v-if="form.mode === opt.value" class="h-2 w-2 rounded-full bg-indigo-600" />
              </div>
              <div>
                <span :class="['text-sm font-medium', form.mode === opt.value ? 'text-indigo-900' : 'text-slate-900']">
                  {{ opt.label }}
                </span>
                <p :class="['mt-0.5 text-xs', form.mode === opt.value ? 'text-indigo-600' : 'text-slate-500']">
                  {{ opt.description }}
                </p>
              </div>
            </div>
          </label>
        </div>
        <p v-if="errors.mode" class="form-error">{{ errors.mode }}</p>
      </div>

      <!-- Evaluation Prompt -->
      <div v-if="form.mode !== 'none'" class="card p-6 space-y-5">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-semibold text-slate-900">Evaluation Prompt</h2>
          <PromptQaIndicator
            :quality-score="qaResult?.qualityScore"
            :is-usable="qaResult?.isUsable"
            :issues="qaResult?.issues || []"
            :loading="qaLoading"
          />
        </div>

        <div>
          <label for="freeform_prompt" class="form-label">Freeform Evaluation Instructions</label>
          <textarea
            id="freeform_prompt"
            v-model="form.freeform_prompt"
            rows="8"
            class="form-textarea"
            placeholder="Describe how the AI should evaluate the learner's performance. What should it look for? What constitutes success or failure?&#10;&#10;Example: Evaluate whether the learner successfully identified the client's budget concerns, proposed a realistic timeline, and maintained a professional tone throughout the conversation."
          />
          <p class="form-help">
            This prompt guides the AI evaluator. Be specific about what to assess.
          </p>
          <p v-if="errors.freeform_prompt" class="form-error">{{ errors.freeform_prompt }}</p>
        </div>
      </div>

      <!-- Criteria -->
      <div v-if="form.mode !== 'none'" class="card p-6 space-y-5">
        <h2 class="text-base font-semibold text-slate-900">Evaluation Criteria</h2>
        <p class="text-sm text-slate-500">Define specific criteria the evaluator should assess.</p>

        <div class="space-y-2">
          <div
            v-for="(criterion, index) in form.generated_criteria"
            :key="index"
            class="flex items-center gap-2 rounded-lg bg-slate-50 p-3 ring-1 ring-inset ring-slate-200"
          >
            <span class="flex-1 text-sm text-slate-700">{{ criterion }}</span>
            <button
              type="button"
              @click="removeCriterion(index)"
              class="rounded p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all duration-200"
            >
              <XMarkIcon class="h-4 w-4" />
            </button>
          </div>
        </div>

        <div class="flex gap-2">
          <input
            v-model="newCriterion"
            type="text"
            class="form-input flex-1"
            placeholder="Add a criterion..."
            @keydown.enter.prevent="addCriterion"
          />
          <button
            type="button"
            @click="addCriterion"
            :disabled="!newCriterion.trim()"
            class="btn-secondary"
          >
            <PlusIcon class="h-4 w-4" />
            Add
          </button>
        </div>
      </div>

      <!-- Scoring Scale -->
      <div v-if="form.mode === 'score_feedback'" class="card p-6 space-y-5">
        <h2 class="text-base font-semibold text-slate-900">Scoring Scale</h2>

        <div>
          <label class="form-label">Scale Type</label>
          <div class="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label
              v-for="scale in scaleTypes"
              :key="scale.value"
              :class="[
                'flex cursor-pointer items-center justify-center rounded-lg p-3 ring-1 ring-inset text-sm font-medium transition-all duration-200',
                form.scoring_scale.type === scale.value
                  ? 'bg-indigo-50 ring-indigo-300 text-indigo-900'
                  : 'bg-white ring-slate-200 text-slate-700 hover:ring-slate-300',
              ]"
            >
              <input
                type="radio"
                :value="scale.value"
                :checked="form.scoring_scale.type === scale.value"
                @change="handleScaleTypeChange(scale.value)"
                class="sr-only"
              />
              {{ scale.label }}
            </label>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex items-center justify-end gap-3 pt-4">
        <button type="button" @click="router.back()" class="btn-secondary">Cancel</button>
        <button type="submit" :disabled="saving" class="btn-primary">
          {{ saving ? 'Saving...' : 'Save Evaluation' }}
        </button>
      </div>
    </form>
  </div>
</template>
