<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthoringStore } from '../../stores/authoring'
import {
  CloudArrowUpIcon,
  SparklesIcon,
  DocumentTextIcon,
  ArrowLeftIcon,
  ChevronDownIcon,
  XMarkIcon,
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
const showContext = ref(false)
const generatingMsgIndex = ref(0)
let msgInterval = null

const generatingMessages = [
  'Reading your source material...',
  'Designing the coaching framework...',
  'Building the character personality...',
  'Writing the scenario objectives...',
  'Creating evaluation criteria...',
]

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

const contextCount = computed(() => {
  let n = 0
  if (industry.value) n++
  if (targetAudience.value) n++
  if (learningObjective.value) n++
  return n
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
  generatingMsgIndex.value = 0
  msgInterval = setInterval(() => {
    generatingMsgIndex.value = (generatingMsgIndex.value + 1) % generatingMessages.length
  }, 2800)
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
    if (msgInterval) { clearInterval(msgInterval); msgInterval = null }
  }
}
</script>

<template>
  <div class="mx-auto max-w-2xl space-y-6">
    <!-- Header -->
    <div class="flex items-center gap-4">
      <button
        @click="router.push('/create')"
        class="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors duration-200"
      >
        <ArrowLeftIcon class="h-5 w-5" />
      </button>
      <div>
        <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Start from Documents</h1>
        <p class="mt-1 text-sm text-slate-500">
          Describe or paste what you want to role-play. AI handles the rest.
        </p>
      </div>
    </div>

    <!-- Primary input: textarea -->
    <div>
      <textarea
        id="content"
        v-model="content"
        rows="10"
        class="form-textarea text-base leading-relaxed"
        placeholder="Paste your training material, describe the conversation scenario, or explain what the learner should practice..."
        @dragenter="handleDragEnter"
        @dragover.prevent
        @dragleave="handleDragLeave"
        @drop="handleDrop"
      />
    </div>

    <!-- File upload: compact inline -->
    <div class="flex items-center gap-3">
      <div
        v-if="uploadedFile"
        class="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 ring-1 ring-inset ring-emerald-200"
      >
        <DocumentTextIcon class="h-4 w-4 text-emerald-600 flex-shrink-0" />
        <span class="text-sm font-medium text-slate-800 truncate max-w-[200px]">{{ uploadedFile.name }}</span>
        <span class="text-xs text-slate-400">{{ (uploadedFile.size / 1024).toFixed(0) }} KB</span>
        <button
          @click="removeFile"
          class="rounded p-0.5 text-slate-400 hover:text-rose-500 transition-colors duration-200"
        >
          <XMarkIcon class="h-3.5 w-3.5" />
        </button>
      </div>

      <label
        v-else
        for="file-upload"
        :class="[
          'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium cursor-pointer transition-colors duration-200',
          isDragging
            ? 'bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-300'
            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700',
        ]"
      >
        <CloudArrowUpIcon class="h-4 w-4" />
        Attach a file
        <span class="text-xs text-slate-400 font-normal">PDF, DOCX, TXT</span>
      </label>
      <input
        id="file-upload"
        type="file"
        accept=".pdf,.docx,.txt,.doc"
        class="sr-only"
        @change="handleFileSelect"
      />
    </div>

    <!-- Optional context: collapsed by default -->
    <div>
      <button
        @click="showContext = !showContext"
        class="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors duration-200"
      >
        <ChevronDownIcon
          :class="[
            'h-4 w-4 transition-transform duration-200',
            showContext ? 'rotate-180' : '',
          ]"
        />
        Add context
        <span v-if="contextCount > 0" class="text-xs text-indigo-600">({{ contextCount }})</span>
      </button>

      <transition
        enter-active-class="transition-all duration-200 ease-out"
        enter-from-class="opacity-0 -translate-y-2 max-h-0"
        enter-to-class="opacity-100 translate-y-0 max-h-[500px]"
        leave-active-class="transition-all duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0 max-h-[500px]"
        leave-to-class="opacity-0 -translate-y-2 max-h-0"
      >
        <div v-if="showContext" class="mt-4 space-y-4 overflow-hidden">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="industry" class="form-label">Industry</label>
              <select id="industry" v-model="industry" class="form-select">
                <option value="">Select...</option>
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
                placeholder="e.g., Sales managers"
              />
            </div>
          </div>
          <div>
            <label for="objective" class="form-label">Learning Objective</label>
            <input
              id="objective"
              v-model="learningObjective"
              type="text"
              class="form-input"
              placeholder="What should the learner be able to do after this role play?"
            />
          </div>
        </div>
      </transition>
    </div>

    <!-- Generate button -->
    <div class="pt-2">
      <button
        @click="handleGenerate"
        :disabled="!canGenerate || generating"
        class="btn-primary w-full justify-center text-base py-3"
      >
        <template v-if="generating">
          <SparklesIcon class="h-5 w-5 animate-spin" />
          Generating...
        </template>
        <template v-else>
          <SparklesIcon class="h-5 w-5" />
          Generate Role Play
        </template>
      </button>
      <p v-if="!canGenerate" class="mt-2 text-center text-xs text-slate-400">
        Write at least a few sentences to get started.
      </p>
    </div>

    <!-- Error -->
    <div v-if="store.error" class="rounded-lg bg-rose-50 p-4 ring-1 ring-inset ring-rose-200">
      <p class="text-sm text-rose-700">{{ store.error }}</p>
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
          <div class="flex h-14 w-14 mx-auto items-center justify-center rounded-full bg-indigo-100">
            <SparklesIcon class="h-7 w-7 text-indigo-600 animate-pulse" />
          </div>
          <p class="text-lg font-semibold text-slate-900">Generating your scenario...</p>
          <transition
            mode="out-in"
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 translate-y-2"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 -translate-y-2"
          >
            <p :key="generatingMsgIndex" class="text-sm text-slate-500">
              {{ generatingMessages[generatingMsgIndex] }}
            </p>
          </transition>
        </div>
      </div>
    </transition>
  </div>
</template>
