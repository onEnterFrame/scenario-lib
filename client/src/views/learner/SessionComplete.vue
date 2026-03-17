<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSessionStore } from '../../stores/session'

const route = useRoute()
const router = useRouter()
const sessionStore = useSessionStore()

const status = ref('analyzing')
let pollInterval = null

const stages = [
  { label: 'Processing transcript', done: ref(false) },
  { label: 'Evaluating performance', done: ref(false) },
  { label: 'Generating feedback', done: ref(false) },
]

onMounted(async () => {
  // Simulate stages for visual feedback
  setTimeout(() => { stages[0].done.value = true }, 1500)
  setTimeout(() => { stages[1].done.value = true }, 3500)

  // Poll for evaluation completion
  pollInterval = setInterval(async () => {
    try {
      const session = await sessionStore.fetchSession(route.params.id)
      if (session.evaluation_result || session.status === 'completed') {
        stages[2].done.value = true
        clearInterval(pollInterval)
        setTimeout(() => {
          router.push(`/sessions/${route.params.id}/feedback`)
        }, 800)
      }
    } catch {
      // Keep polling
    }
  }, 3000)

  // Fallback: redirect after 30 seconds regardless
  setTimeout(() => {
    if (pollInterval) {
      clearInterval(pollInterval)
      router.push(`/sessions/${route.params.id}/feedback`)
    }
  }, 30000)
})

onUnmounted(() => {
  if (pollInterval) clearInterval(pollInterval)
})
</script>

<template>
  <div class="flex items-center justify-center min-h-[60vh]">
    <div class="text-center max-w-md space-y-8">
      <!-- Animated Indicator -->
      <div class="relative mx-auto h-20 w-20">
        <div class="absolute inset-0 rounded-full bg-indigo-100 animate-ping opacity-25" />
        <div class="relative flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100">
          <svg class="h-8 w-8 text-indigo-600 animate-spin" style="animation-duration: 3s" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" d="M12 3a9 9 0 0 1 9 9" />
          </svg>
        </div>
      </div>

      <div>
        <h1 class="text-2xl font-bold text-slate-900 mb-2">Analyzing your conversation...</h1>
        <p class="text-sm text-slate-500">Your performance is being evaluated. This typically takes a few moments.</p>
      </div>

      <!-- Progress Stages -->
      <div class="space-y-3 text-left">
        <div
          v-for="(stage, index) in stages"
          :key="index"
          class="flex items-center gap-3 rounded-lg px-4 py-3 transition-all duration-300"
          :class="stage.done.value ? 'bg-emerald-50' : 'bg-slate-50'"
        >
          <div
            :class="[
              'h-6 w-6 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300',
              stage.done.value ? 'bg-emerald-500' : 'bg-slate-200',
            ]"
          >
            <svg v-if="stage.done.value" class="h-3.5 w-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path class="animate-draw-check" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
            </svg>
            <div v-else class="h-1.5 w-1.5 rounded-full bg-slate-400 animate-pulse" />
          </div>
          <span
            :class="[
              'text-sm font-medium transition-colors duration-300',
              stage.done.value ? 'text-emerald-700' : 'text-slate-500',
            ]"
          >
            {{ stage.label }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
