<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthoringStore } from '../../stores/authoring'
import {
  CloudArrowUpIcon,
  SparklesIcon,
  DocumentTextIcon,
  ArrowLeftIcon,
} from '@heroicons/vue/24/outline'

const router = useRouter()
const store = useAuthoringStore()

const content = ref('')
const industry = ref('')
const targetAudience = ref('')
const learningObjective = ref('')
const isDragging = ref(false)
const uploadedFile = ref(null)
const generating = ref(false)

const industries = [
  'Healthcare',
  'Finance',
  'Technology',
  'Education',
  'Retail',
  'Manufacturing',
  'Consulting',
  'Real Estate',
  'Legal',
  'Other',
]

const canGenerate = computed(() => {
  return content.value.trim().length > 20 || uploadedFile.value
})

function handleDragEnter(e) {
  e.preventDefault()
  isDragging.value = true
}

function handleDragLeave(e) {
  e.preventDefault()
  isDragging.value = false
}

function handleDrop(e) {
  e.preventDefault()
  isDragging.value = false
  const file = e.dataTransfer.files[0]
  if (file) {
    uploadedFile.value = file
  }
}

function handleFileSelect(e) {
  const file = e.target.files[0]
  if (file) {
    uploadedFile.value = file
  }
}

function removeFile() {
  uploadedFile.value = null
}

async function handleGenerate() {
  generating.value = true
  try {
    await store.generateFromDocs({
      content: content.value,
      industry: industry.value,
      targetAudience: targetAudience.value,
      learningObjective: learningObjective.value,
      fileName: uploadedFile.value?.name,
    })
    router.push('/create/review')
  } catch {
    // Error handled by store
  } finally {
    generating.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-8">
    <!-- Header -->
    <div class="flex items-center gap-4">
      <button
        @click="router.push('/create')"
        class="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all duration-200"
      >
        <ArrowLeftIcon class="h-5 w-5" />
      </button>
      <div>
        <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Start from Documents</h1>
        <p class="mt-1 text-sm text-slate-500">
          Paste content or describe your scenario, and AI will generate everything for you.
        </p>
      </div>
    </div>

    <!-- Content Input -->
    <div class="card p-6 space-y-6">
      <div>
        <label for="content" class="form-label">Content or Description</label>
        <textarea
          id="content"
          v-model="content"
          rows="6"
          class="form-textarea"
          placeholder="Paste your training material, describe the situation you want to role-play, or explain the learning objective..."
        />
        <p class="form-help">
          Describe the conversation scenario, paste relevant documents, or explain what the learner should practice.
        </p>
      </div>

      <!-- File Upload -->
      <div>
        <label class="form-label">Upload a Document (optional)</label>
        <div
          @dragenter="handleDragEnter"
          @dragover.prevent
          @dragleave="handleDragLeave"
          @drop="handleDrop"
          :class="[
            'relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed py-10 px-6 transition-all duration-200',
            isDragging
              ? 'border-indigo-400 bg-indigo-50'
              : uploadedFile
                ? 'border-emerald-300 bg-emerald-50'
                : 'border-slate-300 hover:border-slate-400 bg-slate-50',
          ]"
        >
          <div v-if="uploadedFile" class="flex flex-col items-center gap-2">
            <DocumentTextIcon class="h-10 w-10 text-emerald-500" />
            <p class="text-sm font-medium text-slate-900">{{ uploadedFile.name }}</p>
            <p class="text-xs text-slate-500">{{ (uploadedFile.size / 1024).toFixed(1) }} KB</p>
            <button
              @click="removeFile"
              class="text-xs text-rose-600 hover:text-rose-700 font-medium transition-colors duration-200"
            >
              Remove file
            </button>
          </div>
          <div v-else class="flex flex-col items-center gap-2">
            <CloudArrowUpIcon
              :class="[
                'h-10 w-10 transition-colors duration-200',
                isDragging ? 'text-indigo-500' : 'text-slate-300',
              ]"
            />
            <p class="text-sm text-slate-600">
              <label for="file-upload" class="font-semibold text-indigo-600 cursor-pointer hover:text-indigo-500 transition-colors duration-200">
                Upload a file
              </label>
              or drag and drop
            </p>
            <p class="text-xs text-slate-400">PDF, DOCX, TXT up to 10MB</p>
          </div>
          <input
            id="file-upload"
            type="file"
            accept=".pdf,.docx,.txt,.doc"
            class="sr-only"
            @change="handleFileSelect"
          />
        </div>
      </div>

      <!-- Optional Fields -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label for="industry" class="form-label">Industry</label>
          <select id="industry" v-model="industry" class="form-select">
            <option value="">Select industry...</option>
            <option v-for="ind in industries" :key="ind" :value="ind">{{ ind }}</option>
          </select>
        </div>
        <div>
          <label for="audience" class="form-label">Target Audience</label>
          <input
            id="audience"
            v-model="targetAudience"
            type="text"
            class="form-input"
            placeholder="e.g., Sales managers, new hires"
          />
        </div>
      </div>

      <div>
        <label for="objective" class="form-label">Learning Objective</label>
        <textarea
          id="objective"
          v-model="learningObjective"
          rows="3"
          class="form-textarea"
          placeholder="What should the learner be able to do after this role play?"
        />
      </div>
    </div>

    <!-- Generate Button -->
    <div class="flex justify-end">
      <button
        @click="handleGenerate"
        :disabled="!canGenerate || generating"
        class="btn-primary text-base px-8 py-3"
      >
        <template v-if="generating">
          <SparklesIcon class="h-5 w-5 animate-spin" />
          Generating...
        </template>
        <template v-else>
          <SparklesIcon class="h-5 w-5" />
          Generate with AI
        </template>
      </button>
    </div>

    <!-- Generating Overlay -->
    <transition
      enter-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-300"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="generating"
        class="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm"
      >
        <div class="text-center space-y-4">
          <div class="relative mx-auto h-16 w-16">
            <div class="absolute inset-0 rounded-full bg-indigo-100 animate-ping opacity-50" />
            <div class="relative flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100">
              <SparklesIcon class="h-8 w-8 text-indigo-600 animate-pulse" />
            </div>
          </div>
          <p class="text-lg font-semibold text-slate-900">Generating your scenario...</p>
          <p class="text-sm text-slate-500">AI is crafting a coach, character, scenario, and evaluation criteria.</p>
        </div>
      </div>
    </transition>

    <!-- Error Display -->
    <div v-if="store.error" class="rounded-xl bg-rose-50 p-4 ring-1 ring-inset ring-rose-200">
      <p class="text-sm text-rose-700">{{ store.error }}</p>
    </div>
  </div>
</template>
