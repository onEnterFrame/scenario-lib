<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSessionStore } from '../../stores/session'
import { useRealtimeSession } from '../../composables/useRealtimeSession'
import AudioVisualizer from '../../components/AudioVisualizer.vue'
import TranscriptPanel from '../../components/TranscriptPanel.vue'
import {
  StopIcon,
  MicrophoneIcon,
  UserCircleIcon,
  ExclamationTriangleIcon,
} from '@heroicons/vue/24/solid'

const route = useRoute()
const router = useRouter()
const sessionStore = useSessionStore()
const realtime = useRealtimeSession()

const elapsedSeconds = ref(0)
const micPermissionDenied = ref(false)
let timerInterval = null

const formattedTime = computed(() => {
  const m = Math.floor(elapsedSeconds.value / 60)
  const s = elapsedSeconds.value % 60
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
})

const statusLabel = computed(() => {
  switch (realtime.status.value) {
    case 'connecting':
      return 'Connecting...'
    case 'live':
      return 'Live'
    case 'ending':
      return 'Ending session...'
    case 'done':
      return 'Session complete'
    default:
      return 'Initializing...'
  }
})

onMounted(async () => {
  const session = sessionStore.currentSession
  if (!session) {
    try {
      await sessionStore.fetchSession(route.params.id)
    } catch {
      router.push('/')
      return
    }
  }

  try {
    await realtime.connect(sessionStore.currentSession?.role_play_id || route.params.id)
    startTimer()
  } catch (e) {
    if (e.name === 'NotAllowedError' || e.message?.includes('Permission')) {
      micPermissionDenied.value = true
    }
  }
})

onUnmounted(() => {
  stopTimer()
})

function startTimer() {
  timerInterval = setInterval(() => {
    elapsedSeconds.value++
  }, 1000)
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval)
    timerInterval = null
  }
}

async function endSession() {
  stopTimer()
  const transcript = realtime.getTranscript()
  await realtime.disconnect()

  try {
    await sessionStore.completeSession(route.params.id, transcript)
    router.push(`/sessions/${route.params.id}/complete`)
  } catch {
    router.push(`/sessions/${route.params.id}/feedback`)
  }
}
</script>

<template>
  <div class="flex flex-col h-screen bg-slate-950">
    <!-- Top Bar -->
    <div class="flex items-center justify-between px-6 py-4 bg-slate-900/80 backdrop-blur-sm border-b border-slate-800">
      <div class="flex items-center gap-4">
        <!-- Status -->
        <div class="flex items-center gap-2">
          <span
            :class="[
              'h-2.5 w-2.5 rounded-full',
              realtime.status.value === 'live' ? 'bg-emerald-500 animate-pulse' :
              realtime.status.value === 'connecting' ? 'bg-amber-500 animate-pulse' :
              'bg-slate-500',
            ]"
          />
          <span class="text-sm font-medium text-slate-300">{{ statusLabel }}</span>
        </div>
      </div>

      <!-- Timer -->
      <div class="text-lg font-mono font-semibold text-white tabular-nums">
        {{ formattedTime }}
      </div>
    </div>

    <!-- Microphone Permission Error -->
    <div v-if="micPermissionDenied" class="flex-1 flex items-center justify-center p-8">
      <div class="text-center max-w-md space-y-4">
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/20">
          <ExclamationTriangleIcon class="h-8 w-8 text-amber-400" />
        </div>
        <h2 class="text-xl font-bold text-white">Microphone Access Required</h2>
        <p class="text-sm text-slate-400 leading-relaxed">
          This conversation requires microphone access. Please allow microphone permissions in your browser and refresh the page.
        </p>
        <button @click="location.reload()" class="btn-primary">
          <MicrophoneIcon class="h-4 w-4" />
          Retry
        </button>
      </div>
    </div>

    <!-- Realtime Error -->
    <div v-else-if="realtime.error.value && realtime.status.value !== 'live'" class="flex-1 flex items-center justify-center p-8">
      <div class="text-center max-w-md space-y-4">
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/20">
          <ExclamationTriangleIcon class="h-8 w-8 text-rose-400" />
        </div>
        <h2 class="text-xl font-bold text-white">Connection Error</h2>
        <p class="text-sm text-slate-400 leading-relaxed">{{ realtime.error.value }}</p>
        <button @click="router.back()" class="btn-secondary">Go Back</button>
      </div>
    </div>

    <!-- Main Session Content -->
    <template v-else>
      <!-- Character & Visualizer -->
      <div class="flex flex-col items-center py-8 px-4 flex-shrink-0">
        <div class="flex h-16 w-16 items-center justify-center rounded-full bg-violet-500/20 ring-2 ring-violet-500/30 mb-4">
          <UserCircleIcon class="h-10 w-10 text-violet-400" />
        </div>
        <AudioVisualizer :active="realtime.status.value === 'live'" />
      </div>

      <!-- Transcript -->
      <div class="flex-1 overflow-hidden mx-4 mb-4 rounded-xl bg-slate-900 ring-1 ring-slate-800">
        <TranscriptPanel
          :messages="realtime.transcript.value"
          :auto-scroll="true"
          character-name="Character"
        />
      </div>

      <!-- Bottom Bar -->
      <div class="flex items-center justify-center px-6 py-5 bg-slate-900/80 backdrop-blur-sm border-t border-slate-800">
        <button
          @click="endSession"
          :disabled="realtime.status.value === 'ending'"
          class="inline-flex items-center gap-3 rounded-full bg-rose-600 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-rose-600/30 transition-all duration-200 hover:bg-rose-500 hover:shadow-rose-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <StopIcon class="h-6 w-6" />
          End Session
        </button>
      </div>
    </template>
  </div>
</template>
