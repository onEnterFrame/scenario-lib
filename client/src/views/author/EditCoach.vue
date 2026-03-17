<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthoringStore } from '../../stores/authoring'
import TagInput from '../../components/TagInput.vue'
import { ArrowLeftIcon } from '@heroicons/vue/24/outline'

const route = useRoute()
const router = useRouter()
const store = useAuthoringStore()

const saving = ref(false)
const errors = ref({})
const form = ref({
  title: '',
  description: '',
  coaching_style: '',
  tone: '',
  strictness: 'medium',
  focus_areas: [],
  feedback_timing: 'post_session',
  default_evaluation_mode: 'score_feedback',
  prompt_template: '',
})

const toneOptions = ['Encouraging', 'Direct', 'Socratic', 'Empathetic', 'Challenging', 'Neutral']
const strictnessOptions = [
  { value: 'low', label: 'Low', description: 'Lenient and forgiving, focuses on encouragement' },
  { value: 'medium', label: 'Medium', description: 'Balanced approach with constructive feedback' },
  { value: 'high', label: 'High', description: 'Rigorous and demanding, expects excellence' },
]
const feedbackTimingOptions = [
  { value: 'post_session', label: 'Post-Session', description: 'All feedback delivered after the conversation ends' },
  { value: 'light_live', label: 'Light Live', description: 'Brief hints during conversation, detailed feedback after' },
  { value: 'hybrid', label: 'Hybrid', description: 'Active coaching during and after the conversation' },
]
const evaluationModes = [
  { value: 'none', label: 'None' },
  { value: 'feedback_only', label: 'Feedback Only' },
  { value: 'score_feedback', label: 'Score + Feedback' },
  { value: 'pass_fail_feedback', label: 'Pass/Fail + Feedback' },
]

onMounted(async () => {
  const id = route.params.id
  if (id && id !== 'new') {
    try {
      const coach = await store.fetchCoach(id)
      Object.assign(form.value, coach)
    } catch {
      router.push('/')
    }
  }
})

function validate() {
  const errs = {}
  if (!form.value.title.trim()) errs.title = 'Title is required'
  if (!form.value.coaching_style.trim()) errs.coaching_style = 'Coaching style is required'
  if (!form.value.tone.trim()) errs.tone = 'Tone is required'
  if (!form.value.prompt_template.trim()) errs.prompt_template = 'Prompt template is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function handleSave() {
  if (!validate()) return
  saving.value = true
  try {
    const id = route.params.id
    if (id && id !== 'new') {
      await store.updateCoach(id, form.value)
    } else {
      await store.createCoach(form.value)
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
          {{ route.params.id === 'new' ? 'Create Coach' : 'Edit Coach' }}
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          Define the coaching framework for your role play sessions.
        </p>
      </div>
    </div>

    <form @submit.prevent="handleSave" class="space-y-6">
      <!-- Basic Info -->
      <div class="card p-6 space-y-5">
        <h2 class="text-base font-semibold text-slate-900">Basic Information</h2>

        <div>
          <label for="title" class="form-label">Title</label>
          <input id="title" v-model="form.title" type="text" class="form-input" placeholder="e.g., Active Listening Coach" />
          <p v-if="errors.title" class="form-error">{{ errors.title }}</p>
        </div>

        <div>
          <label for="description" class="form-label">Description</label>
          <textarea id="description" v-model="form.description" rows="3" class="form-textarea" placeholder="Brief description of this coaching approach..." />
        </div>
      </div>

      <!-- Coaching Style -->
      <div class="card p-6 space-y-5">
        <h2 class="text-base font-semibold text-slate-900">Coaching Style</h2>

        <div>
          <label for="coaching_style" class="form-label">Coaching Approach</label>
          <textarea id="coaching_style" v-model="form.coaching_style" rows="4" class="form-textarea" placeholder="Describe the coaching methodology, how the coach guides the learner, and what techniques are used..." />
          <p class="form-help">Explain the coaching philosophy and techniques used during sessions.</p>
          <p v-if="errors.coaching_style" class="form-error">{{ errors.coaching_style }}</p>
        </div>

        <div>
          <label for="tone" class="form-label">Tone</label>
          <select id="tone" v-model="form.tone" class="form-select">
            <option value="">Select a tone...</option>
            <option v-for="t in toneOptions" :key="t" :value="t.toLowerCase()">{{ t }}</option>
          </select>
          <p v-if="errors.tone" class="form-error">{{ errors.tone }}</p>
        </div>

        <div>
          <label class="form-label">Strictness</label>
          <div class="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label
              v-for="opt in strictnessOptions"
              :key="opt.value"
              :class="[
                'relative flex cursor-pointer rounded-lg p-4 ring-1 ring-inset transition-all duration-200',
                form.strictness === opt.value
                  ? 'bg-indigo-50 ring-indigo-300'
                  : 'bg-white ring-slate-200 hover:ring-slate-300',
              ]"
            >
              <input
                v-model="form.strictness"
                type="radio"
                :value="opt.value"
                class="sr-only"
              />
              <div>
                <span :class="['text-sm font-medium', form.strictness === opt.value ? 'text-indigo-900' : 'text-slate-900']">
                  {{ opt.label }}
                </span>
                <p :class="['mt-0.5 text-xs', form.strictness === opt.value ? 'text-indigo-600' : 'text-slate-500']">
                  {{ opt.description }}
                </p>
              </div>
            </label>
          </div>
        </div>

        <div>
          <label class="form-label">Focus Areas</label>
          <TagInput v-model="form.focus_areas" placeholder="e.g., active listening, empathy, objection handling" />
          <p class="form-help">Key skills the coach will focus on during evaluation.</p>
        </div>
      </div>

      <!-- Feedback Settings -->
      <div class="card p-6 space-y-5">
        <h2 class="text-base font-semibold text-slate-900">Feedback Settings</h2>

        <div>
          <label class="form-label">Feedback Timing</label>
          <div class="mt-2 space-y-3">
            <label
              v-for="opt in feedbackTimingOptions"
              :key="opt.value"
              :class="[
                'flex cursor-pointer rounded-lg p-4 ring-1 ring-inset transition-all duration-200',
                form.feedback_timing === opt.value
                  ? 'bg-indigo-50 ring-indigo-300'
                  : 'bg-white ring-slate-200 hover:ring-slate-300',
              ]"
            >
              <input
                v-model="form.feedback_timing"
                type="radio"
                :value="opt.value"
                class="sr-only"
              />
              <div>
                <span :class="['text-sm font-medium', form.feedback_timing === opt.value ? 'text-indigo-900' : 'text-slate-900']">
                  {{ opt.label }}
                </span>
                <p :class="['mt-0.5 text-xs', form.feedback_timing === opt.value ? 'text-indigo-600' : 'text-slate-500']">
                  {{ opt.description }}
                </p>
              </div>
            </label>
          </div>
        </div>

        <div>
          <label for="eval_mode" class="form-label">Default Evaluation Mode</label>
          <select id="eval_mode" v-model="form.default_evaluation_mode" class="form-select">
            <option v-for="mode in evaluationModes" :key="mode.value" :value="mode.value">
              {{ mode.label }}
            </option>
          </select>
        </div>
      </div>

      <!-- Prompt Template -->
      <div class="card p-6 space-y-5">
        <h2 class="text-base font-semibold text-slate-900">Prompt Template</h2>

        <div>
          <label for="prompt_template" class="form-label">System Prompt Instructions</label>
          <textarea
            id="prompt_template"
            v-model="form.prompt_template"
            rows="10"
            class="form-textarea font-mono text-sm"
            placeholder="Write the system prompt that defines how this coach should behave during conversations..."
          />
          <p class="form-help">
            This template is combined with the character and scenario to create the full system prompt.
          </p>
          <p v-if="errors.prompt_template" class="form-error">{{ errors.prompt_template }}</p>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex items-center justify-end gap-3 pt-4">
        <button type="button" @click="router.back()" class="btn-secondary">Cancel</button>
        <button type="submit" :disabled="saving" class="btn-primary">
          {{ saving ? 'Saving...' : 'Save Coach' }}
        </button>
      </div>
    </form>
  </div>
</template>
