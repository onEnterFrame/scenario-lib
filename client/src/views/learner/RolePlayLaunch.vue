<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthoringStore } from '../../stores/authoring'
import { useSessionStore } from '../../stores/session'
import {
  MicrophoneIcon,
  UserCircleIcon,
  ClockIcon,
  SignalIcon,
  ShieldCheckIcon,
  ChatBubbleLeftRightIcon,
} from '@heroicons/vue/24/outline'

const route = useRoute()
const router = useRouter()
const authoringStore = useAuthoringStore()
const sessionStore = useSessionStore()

const loading = ref(true)
const starting = ref(false)

const rolePlay = ref(null)
const character = ref(null)
const scenario = ref(null)

const tips = [
  { icon: ChatBubbleLeftRightIcon, text: 'Speak naturally, as you would in a real conversation.' },
  { icon: ShieldCheckIcon, text: 'Stay in your role throughout the interaction.' },
  { icon: SignalIcon, text: 'Ensure you have a stable internet connection.' },
  { icon: MicrophoneIcon, text: 'Use a quiet environment for best results.' },
]

onMounted(async () => {
  try {
    const rp = await authoringStore.fetchRolePlay(route.params.id)
    rolePlay.value = rp
    const [ch, s] = await Promise.all([
      authoringStore.fetchCharacter(rp.character_id),
      authoringStore.fetchScenario(rp.scenario_id),
    ])
    character.value = ch
    scenario.value = s
  } catch {
    // Error handled
  } finally {
    loading.value = false
  }
})

async function startConversation() {
  starting.value = true
  try {
    const session = await sessionStore.createSession(route.params.id)
    router.push(`/sessions/${session.id}`)
  } catch {
    starting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-2xl">
    <!-- Loading -->
    <div v-if="loading" class="space-y-6">
      <div class="card p-8">
        <div class="flex flex-col items-center space-y-4">
          <div class="skeleton h-20 w-20 rounded-full" />
          <div class="skeleton h-8 w-48" />
          <div class="skeleton h-4 w-32" />
          <div class="skeleton h-24 w-full mt-4" />
        </div>
      </div>
    </div>

    <template v-else-if="rolePlay && character && scenario">
      <!-- Hero Card -->
      <div class="card overflow-hidden">
        <!-- Gradient Header -->
        <div class="bg-gradient-to-br from-indigo-600 to-violet-600 px-8 py-10 text-center">
          <div class="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm ring-4 ring-white/30 mb-4">
            <UserCircleIcon class="h-12 w-12 text-white" />
          </div>
          <h2 class="text-2xl font-bold text-white">{{ character.name }}</h2>
          <p class="text-indigo-200 mt-1">{{ character.role }}</p>
        </div>

        <!-- Content -->
        <div class="p-8 space-y-6">
          <!-- Scenario Title -->
          <div class="text-center">
            <h1 class="text-xl font-bold text-slate-900">{{ scenario.title }}</h1>
            <div class="flex items-center justify-center gap-4 mt-2 text-sm text-slate-500">
              <span class="flex items-center gap-1">
                <ClockIcon class="h-4 w-4" />
                {{ scenario.expected_conversation_length_minutes || 10 }} min
              </span>
              <span
                :class="[
                  'badge',
                  scenario.difficulty === 'hard' ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20' :
                  scenario.difficulty === 'medium' ? 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20' :
                  'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                ]"
              >
                {{ scenario.difficulty }}
              </span>
            </div>
          </div>

          <!-- Your Role -->
          <div class="rounded-xl bg-indigo-50 p-5 ring-1 ring-inset ring-indigo-100">
            <p class="text-xs font-medium text-indigo-600 uppercase tracking-wide mb-1">Your Role</p>
            <p class="text-sm font-semibold text-indigo-900">{{ scenario.learner_role }}</p>
          </div>

          <!-- Objective -->
          <div>
            <p class="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Objective</p>
            <p class="text-sm text-slate-700 leading-relaxed">{{ scenario.objective }}</p>
          </div>

          <!-- Context -->
          <div v-if="scenario.situation">
            <p class="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Situation</p>
            <p class="text-sm text-slate-700 leading-relaxed">{{ scenario.situation }}</p>
          </div>

          <!-- Tips -->
          <div class="border-t border-slate-100 pt-6">
            <p class="text-xs font-medium text-slate-500 uppercase tracking-wide mb-4">Before you start</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                v-for="(tip, i) in tips"
                :key="i"
                class="flex items-start gap-2.5 rounded-lg bg-slate-50 p-3"
              >
                <component :is="tip.icon" class="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <p class="text-xs text-slate-600 leading-relaxed">{{ tip.text }}</p>
              </div>
            </div>
          </div>

          <!-- Start Button -->
          <button
            @click="startConversation"
            :disabled="starting"
            class="w-full btn-primary justify-center text-base py-4"
          >
            <MicrophoneIcon class="h-5 w-5" />
            {{ starting ? 'Starting...' : 'Start Conversation' }}
          </button>
        </div>
      </div>
    </template>
  </div>
</template>
