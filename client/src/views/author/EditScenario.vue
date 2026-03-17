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
  category: '',
  learner_role: '',
  situation: '',
  objective: '',
  business_context: '',
  constraints: [],
  important_facts: [],
  possible_tensions: [],
  difficulty: 'medium',
  expected_conversation_length_minutes: 10,
  prompt_template: '',
})

const categories = [
  'Sales',
  'Customer Service',
  'Management',
  'Negotiation',
  'Conflict Resolution',
  'Interview',
  'Coaching',
  'Presentation',
  'Compliance',
  'Other',
]

const difficultyOptions = [
  { value: 'easy', label: 'Easy', description: 'Straightforward situation with cooperative character' },
  { value: 'medium', label: 'Medium', description: 'Moderate challenges requiring good technique' },
  { value: 'hard', label: 'Hard', description: 'Complex situation with significant resistance' },
]

onMounted(async () => {
  const id = route.params.id
  if (id && id !== 'new') {
    try {
      const scenario = await store.fetchScenario(id)
      Object.assign(form.value, scenario)
    } catch {
      router.push('/')
    }
  }
})

function validate() {
  const errs = {}
  if (!form.value.title.trim()) errs.title = 'Title is required'
  if (!form.value.category.trim()) errs.category = 'Category is required'
  if (!form.value.learner_role.trim()) errs.learner_role = 'Learner role is required'
  if (!form.value.situation.trim()) errs.situation = 'Situation is required'
  if (!form.value.objective.trim()) errs.objective = 'Objective is required'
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
      await store.updateScenario(id, form.value)
    } else {
      await store.createScenario(form.value)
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
          {{ route.params.id === 'new' ? 'Create Scenario' : 'Edit Scenario' }}
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          Define the situation and context for the learner's role play.
        </p>
      </div>
    </div>

    <form @submit.prevent="handleSave" class="space-y-6">
      <!-- Basic Info -->
      <div class="card p-6 space-y-5">
        <h2 class="text-base font-semibold text-slate-900">Basic Information</h2>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="title" class="form-label">Title</label>
            <input id="title" v-model="form.title" type="text" class="form-input" placeholder="e.g., Budget Reduction Negotiation" />
            <p v-if="errors.title" class="form-error">{{ errors.title }}</p>
          </div>
          <div>
            <label for="category" class="form-label">Category</label>
            <select id="category" v-model="form.category" class="form-select">
              <option value="">Select category...</option>
              <option v-for="c in categories" :key="c" :value="c.toLowerCase()">{{ c }}</option>
            </select>
            <p v-if="errors.category" class="form-error">{{ errors.category }}</p>
          </div>
        </div>

        <div>
          <label for="learner_role" class="form-label">Learner's Role</label>
          <input id="learner_role" v-model="form.learner_role" type="text" class="form-input" placeholder="e.g., Regional Sales Manager" />
          <p class="form-help">The role the learner will play in this scenario.</p>
          <p v-if="errors.learner_role" class="form-error">{{ errors.learner_role }}</p>
        </div>
      </div>

      <!-- Situation -->
      <div class="card p-6 space-y-5">
        <h2 class="text-base font-semibold text-slate-900">Situation</h2>

        <div>
          <label for="situation" class="form-label">Situation Description</label>
          <textarea id="situation" v-model="form.situation" rows="4" class="form-textarea" placeholder="Describe the situation the learner finds themselves in..." />
          <p v-if="errors.situation" class="form-error">{{ errors.situation }}</p>
        </div>

        <div>
          <label for="objective" class="form-label">Learning Objective</label>
          <textarea id="objective" v-model="form.objective" rows="3" class="form-textarea" placeholder="What should the learner accomplish in this conversation?" />
          <p v-if="errors.objective" class="form-error">{{ errors.objective }}</p>
        </div>

        <div>
          <label for="business_context" class="form-label">Business Context (optional)</label>
          <textarea id="business_context" v-model="form.business_context" rows="3" class="form-textarea" placeholder="Relevant business background, market conditions, or organizational context..." />
        </div>
      </div>

      <!-- Details -->
      <div class="card p-6 space-y-5">
        <h2 class="text-base font-semibold text-slate-900">Conversation Details</h2>

        <div>
          <label class="form-label">Constraints</label>
          <TagInput v-model="form.constraints" placeholder="e.g., budget cap of $50k, must close by Q2" />
          <p class="form-help">Limitations or boundaries that apply to the scenario.</p>
        </div>

        <div>
          <label class="form-label">Important Facts</label>
          <TagInput v-model="form.important_facts" placeholder="Key information the learner should discover or use" />
        </div>

        <div>
          <label class="form-label">Possible Tensions</label>
          <TagInput v-model="form.possible_tensions" placeholder="Points of conflict or difficulty that may arise" />
        </div>
      </div>

      <!-- Difficulty & Length -->
      <div class="card p-6 space-y-5">
        <h2 class="text-base font-semibold text-slate-900">Difficulty & Pacing</h2>

        <div>
          <label class="form-label">Difficulty</label>
          <div class="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label
              v-for="opt in difficultyOptions"
              :key="opt.value"
              :class="[
                'relative flex cursor-pointer rounded-lg p-4 ring-1 ring-inset transition-all duration-200',
                form.difficulty === opt.value
                  ? 'bg-indigo-50 ring-indigo-300'
                  : 'bg-white ring-slate-200 hover:ring-slate-300',
              ]"
            >
              <input v-model="form.difficulty" type="radio" :value="opt.value" class="sr-only" />
              <div>
                <span :class="['text-sm font-medium', form.difficulty === opt.value ? 'text-indigo-900' : 'text-slate-900']">
                  {{ opt.label }}
                </span>
                <p :class="['mt-0.5 text-xs', form.difficulty === opt.value ? 'text-indigo-600' : 'text-slate-500']">
                  {{ opt.description }}
                </p>
              </div>
            </label>
          </div>
        </div>

        <div>
          <label for="length" class="form-label">Expected Conversation Length (minutes)</label>
          <input
            id="length"
            v-model.number="form.expected_conversation_length_minutes"
            type="number"
            min="1"
            max="60"
            class="form-input max-w-[200px]"
          />
          <p class="form-help">Approximate duration for the conversation.</p>
        </div>
      </div>

      <!-- Prompt Template -->
      <div class="card p-6 space-y-5">
        <h2 class="text-base font-semibold text-slate-900">Prompt Template</h2>

        <div>
          <label for="prompt_template" class="form-label">Scenario Instructions</label>
          <textarea
            id="prompt_template"
            v-model="form.prompt_template"
            rows="10"
            class="form-textarea font-mono text-sm"
            placeholder="Additional instructions that shape how this scenario plays out..."
          />
          <p class="form-help">
            These instructions are combined with the coach and character to create the full system prompt.
          </p>
          <p v-if="errors.prompt_template" class="form-error">{{ errors.prompt_template }}</p>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex items-center justify-end gap-3 pt-4">
        <button type="button" @click="router.back()" class="btn-secondary">Cancel</button>
        <button type="submit" :disabled="saving" class="btn-primary">
          {{ saving ? 'Saving...' : 'Save Scenario' }}
        </button>
      </div>
    </form>
  </div>
</template>
