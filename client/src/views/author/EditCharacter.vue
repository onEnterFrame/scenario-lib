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
  name: '',
  role: '',
  personality: '',
  goals: [],
  frustrations: [],
  objections: [],
  communication_style: '',
  emotional_baseline: '',
  escalation_style: '',
  backstory: '',
  voice_style_hints: [],
  prompt_template: '',
})

const communicationStyles = [
  'Direct',
  'Analytical',
  'Persuasive',
  'Cautious',
  'Informal',
  'Formal',
  'Emotional',
  'Reserved',
]

const emotionalBaselines = [
  'Neutral',
  'Skeptical',
  'Enthusiastic',
  'Frustrated',
  'Anxious',
  'Confident',
  'Impatient',
  'Friendly',
]

const escalationStyles = [
  'Gradual',
  'Sudden',
  'Passive-aggressive',
  'Direct confrontation',
  'Withdrawal',
  'None',
]

onMounted(async () => {
  const id = route.params.id
  if (id && id !== 'new') {
    try {
      const character = await store.fetchCharacter(id)
      Object.assign(form.value, character)
    } catch {
      router.push('/')
    }
  }
})

function validate() {
  const errs = {}
  if (!form.value.name.trim()) errs.name = 'Name is required'
  if (!form.value.role.trim()) errs.role = 'Role is required'
  if (!form.value.personality.trim()) errs.personality = 'Personality is required'
  if (!form.value.communication_style.trim()) errs.communication_style = 'Communication style is required'
  if (!form.value.emotional_baseline.trim()) errs.emotional_baseline = 'Emotional baseline is required'
  if (!form.value.escalation_style.trim()) errs.escalation_style = 'Escalation style is required'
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
      await store.updateCharacter(id, form.value)
    } else {
      await store.createCharacter(form.value)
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
          {{ route.params.id === 'new' ? 'Create Character' : 'Edit Character' }}
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          Define the AI character that learners will interact with.
        </p>
      </div>
    </div>

    <form @submit.prevent="handleSave" class="space-y-6">
      <!-- Identity -->
      <div class="card p-6 space-y-5">
        <h2 class="text-base font-semibold text-slate-900">Identity</h2>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="name" class="form-label">Name</label>
            <input id="name" v-model="form.name" type="text" class="form-input" placeholder="e.g., Sarah Chen" />
            <p v-if="errors.name" class="form-error">{{ errors.name }}</p>
          </div>
          <div>
            <label for="role" class="form-label">Role</label>
            <input id="role" v-model="form.role" type="text" class="form-input" placeholder="e.g., VP of Finance" />
            <p v-if="errors.role" class="form-error">{{ errors.role }}</p>
          </div>
        </div>

        <div>
          <label for="personality" class="form-label">Personality</label>
          <textarea id="personality" v-model="form.personality" rows="4" class="form-textarea" placeholder="Describe the character's personality traits, attitudes, and how they typically interact..." />
          <p class="form-help">A rich personality description helps the AI create a more believable character.</p>
          <p v-if="errors.personality" class="form-error">{{ errors.personality }}</p>
        </div>

        <div>
          <label for="backstory" class="form-label">Backstory (optional)</label>
          <textarea id="backstory" v-model="form.backstory" rows="3" class="form-textarea" placeholder="Relevant background, recent events, or context that shapes this character's perspective..." />
        </div>
      </div>

      <!-- Motivations -->
      <div class="card p-6 space-y-5">
        <h2 class="text-base font-semibold text-slate-900">Motivations</h2>

        <div>
          <label class="form-label">Goals</label>
          <TagInput v-model="form.goals" placeholder="What does this character want to achieve?" />
          <p class="form-help">The character's objectives in the conversation.</p>
        </div>

        <div>
          <label class="form-label">Frustrations</label>
          <TagInput v-model="form.frustrations" placeholder="What frustrates or concerns this character?" />
          <p class="form-help">Pain points that can surface during the conversation.</p>
        </div>

        <div>
          <label class="form-label">Objections</label>
          <TagInput v-model="form.objections" placeholder="Common pushback the character might give" />
          <p class="form-help">Typical objections the learner may need to address.</p>
        </div>
      </div>

      <!-- Behavior -->
      <div class="card p-6 space-y-5">
        <h2 class="text-base font-semibold text-slate-900">Behavior</h2>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="comm_style" class="form-label">Communication Style</label>
            <select id="comm_style" v-model="form.communication_style" class="form-select">
              <option value="">Select style...</option>
              <option v-for="s in communicationStyles" :key="s" :value="s.toLowerCase()">{{ s }}</option>
            </select>
            <p v-if="errors.communication_style" class="form-error">{{ errors.communication_style }}</p>
          </div>

          <div>
            <label for="emotional" class="form-label">Emotional Baseline</label>
            <select id="emotional" v-model="form.emotional_baseline" class="form-select">
              <option value="">Select baseline...</option>
              <option v-for="e in emotionalBaselines" :key="e" :value="e.toLowerCase()">{{ e }}</option>
            </select>
            <p v-if="errors.emotional_baseline" class="form-error">{{ errors.emotional_baseline }}</p>
          </div>
        </div>

        <div>
          <label for="escalation" class="form-label">Escalation Style</label>
          <select id="escalation" v-model="form.escalation_style" class="form-select">
            <option value="">Select style...</option>
            <option v-for="e in escalationStyles" :key="e" :value="e.toLowerCase()">{{ e }}</option>
          </select>
          <p class="form-help">How the character responds when things get tense or aren't going well.</p>
          <p v-if="errors.escalation_style" class="form-error">{{ errors.escalation_style }}</p>
        </div>

        <div>
          <label class="form-label">Voice Style Hints</label>
          <TagInput v-model="form.voice_style_hints" placeholder="e.g., measured pace, slight southern accent, professional" />
          <p class="form-help">Hints for how the character should sound in voice conversations.</p>
        </div>
      </div>

      <!-- Prompt Template -->
      <div class="card p-6 space-y-5">
        <h2 class="text-base font-semibold text-slate-900">Prompt Template</h2>

        <div>
          <label for="prompt_template" class="form-label">Character Instructions</label>
          <textarea
            id="prompt_template"
            v-model="form.prompt_template"
            rows="10"
            class="form-textarea font-mono text-sm"
            placeholder="Write the instructions that tell the AI how to embody this character..."
          />
          <p class="form-help">
            Detailed instructions for the AI on how to play this character during conversations.
          </p>
          <p v-if="errors.prompt_template" class="form-error">{{ errors.prompt_template }}</p>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex items-center justify-end gap-3 pt-4">
        <button type="button" @click="router.back()" class="btn-secondary">Cancel</button>
        <button type="submit" :disabled="saving" class="btn-primary">
          {{ saving ? 'Saving...' : 'Save Character' }}
        </button>
      </div>
    </form>
  </div>
</template>
