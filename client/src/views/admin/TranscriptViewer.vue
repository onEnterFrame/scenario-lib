<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSessionStore } from '../../stores/session'
import { useAuthoringStore } from '../../stores/authoring'
import EvaluationResultCard from '../../components/EvaluationResultCard.vue'
import {
  ArrowLeftIcon,
  UserCircleIcon,
  CpuChipIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
} from '@heroicons/vue/24/outline'
import {
  CheckCircleIcon as CheckCircleSolid,
  XCircleIcon as XCircleSolid,
} from '@heroicons/vue/24/solid'

const route = useRoute()
const router = useRouter()
const sessionStore = useSessionStore()
const authoringStore = useAuthoringStore()

const loading = ref(true)
const session = ref(null)
const evaluation = ref(null)
const rolePlay = ref(null)

const evidence = computed(() => {
  if (!evaluation.value?.criteria_results) return new Set()
  const quotes = new Set()
  evaluation.value.criteria_results.forEach((c) => {
    if (c.evidence) {
      c.evidence.forEach((e) => quotes.add(e.toLowerCase().trim()))
    }
  })
  return quotes
})

function isEvidenceMessage(text) {
  if (!text || evidence.value.size === 0) return false
  const lower = text.toLowerCase().trim()
  for (const q of evidence.value) {
    if (lower.includes(q) || q.includes(lower)) return true
  }
  return false
}

function formatTime(timestamp) {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function formatDate(dateStr) {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

onMounted(async () => {
  try {
    const s = await sessionStore.fetchSession(route.params.id)
    session.value = s
    evaluation.value = s.evaluation_result

    if (s.role_play_id) {
      try {
        rolePlay.value = await authoringStore.fetchRolePlay(s.role_play_id)
      } catch {
        // Non-critical
      }
    }
  } catch {
    // Error handled
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="space-y-8">
    <!-- Header -->
    <div class="flex items-center gap-4">
      <button
        @click="router.push('/reports')"
        class="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all duration-200"
      >
        <ArrowLeftIcon class="h-5 w-5" />
      </button>
      <div>
        <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Session Transcript</h1>
        <p v-if="session" class="mt-1 text-sm text-slate-500">
          {{ rolePlay?.title || 'Role Play' }} -- {{ formatDate(session.started_at) }}
        </p>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 card p-6 space-y-4">
        <div v-for="i in 6" :key="i" class="flex gap-3" :class="i % 2 === 0 ? 'flex-row-reverse' : ''">
          <div class="skeleton h-8 w-8 rounded-full flex-shrink-0" />
          <div class="skeleton h-16 w-3/4 rounded-xl" />
        </div>
      </div>
      <div class="card p-6 space-y-3">
        <div class="skeleton h-6 w-1/2" />
        <div class="skeleton h-4 w-full" />
        <div class="skeleton h-4 w-3/4" />
      </div>
    </div>

    <template v-else-if="session">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Transcript Panel -->
        <div class="lg:col-span-2 card overflow-hidden">
          <div class="px-5 py-4 border-b border-slate-100 bg-slate-50">
            <div class="flex items-center justify-between">
              <h2 class="text-sm font-semibold text-slate-900">Conversation</h2>
              <div class="flex items-center gap-2 text-xs text-slate-500">
                <ClockIcon class="h-3.5 w-3.5" />
                {{ session.duration_seconds ? `${Math.floor(session.duration_seconds / 60)}m ${session.duration_seconds % 60}s` : '-' }}
              </div>
            </div>
          </div>

          <div class="p-5 space-y-4 max-h-[600px] overflow-y-auto">
            <div v-if="!session.transcript || session.transcript.length === 0" class="text-center py-12 text-sm text-slate-400">
              No transcript data available.
            </div>

            <div
              v-for="(msg, i) in (session.transcript || [])"
              :key="i"
              :class="[
                'flex gap-3',
                msg.speaker === 'learner' ? 'flex-row-reverse' : '',
              ]"
            >
              <div
                :class="[
                  'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full',
                  msg.speaker === 'learner' ? 'bg-indigo-100' : 'bg-violet-100',
                ]"
              >
                <UserCircleIcon v-if="msg.speaker === 'learner'" class="h-5 w-5 text-indigo-600" />
                <CpuChipIcon v-else class="h-5 w-5 text-violet-600" />
              </div>

              <div
                :class="[
                  'max-w-[75%] rounded-xl px-4 py-2.5',
                  msg.speaker === 'learner'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white ring-1 ring-slate-200 text-slate-900',
                  isEvidenceMessage(msg.text) && msg.speaker !== 'learner' && 'ring-amber-300 bg-amber-50',
                  isEvidenceMessage(msg.text) && msg.speaker === 'learner' && 'ring-2 ring-amber-400',
                ]"
              >
                <p class="text-xs font-medium mb-0.5" :class="msg.speaker === 'learner' ? 'text-indigo-200' : 'text-slate-500'">
                  {{ msg.speaker === 'learner' ? 'Learner' : 'Character' }}
                </p>
                <p :class="['text-sm leading-relaxed', msg.speaker === 'learner' ? 'text-indigo-50' : 'text-slate-700']">
                  {{ msg.text }}
                </p>
                <p :class="['text-[10px] mt-1', msg.speaker === 'learner' ? 'text-indigo-300' : 'text-slate-400']">
                  {{ formatTime(msg.timestamp) }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Evaluation Sidebar -->
        <div class="space-y-6">
          <!-- Score Card -->
          <div v-if="evaluation" class="card p-5">
            <h2 class="text-sm font-semibold text-slate-900 mb-4">Evaluation Results</h2>

            <div class="text-center mb-4">
              <p class="text-3xl font-bold text-slate-900">
                {{ evaluation.overall_score ?? '-' }}
                <span class="text-base text-slate-400 font-normal">/ {{ evaluation.scoring_scale?.max || 10 }}</span>
              </p>

              <div v-if="evaluation.pass != null" class="mt-2">
                <span
                  v-if="evaluation.pass"
                  class="inline-flex items-center gap-1 text-sm font-medium text-emerald-600"
                >
                  <CheckCircleSolid class="h-4 w-4" /> Passed
                </span>
                <span v-else class="inline-flex items-center gap-1 text-sm font-medium text-rose-600">
                  <XCircleSolid class="h-4 w-4" /> Not Passed
                </span>
              </div>
            </div>

            <p v-if="evaluation.summary" class="text-xs text-slate-500 leading-relaxed">
              {{ evaluation.summary }}
            </p>
          </div>

          <!-- Strengths -->
          <div v-if="evaluation?.strengths?.length" class="card p-5">
            <h3 class="text-xs font-semibold text-slate-900 uppercase tracking-wide mb-3">Strengths</h3>
            <ul class="space-y-2">
              <li
                v-for="(s, i) in evaluation.strengths"
                :key="i"
                class="flex items-start gap-2 text-xs text-slate-600"
              >
                <CheckCircleIcon class="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                {{ s }}
              </li>
            </ul>
          </div>

          <!-- Missed Opportunities -->
          <div v-if="evaluation?.missed_opportunities?.length" class="card p-5">
            <h3 class="text-xs font-semibold text-slate-900 uppercase tracking-wide mb-3">Areas for Improvement</h3>
            <ul class="space-y-2">
              <li
                v-for="(m, i) in evaluation.missed_opportunities"
                :key="i"
                class="flex items-start gap-2 text-xs text-slate-600"
              >
                <ExclamationTriangleIcon class="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                {{ m }}
              </li>
            </ul>
          </div>

          <!-- Criteria -->
          <div v-if="evaluation?.criteria_results?.length" class="space-y-3">
            <h3 class="text-xs font-semibold text-slate-900 uppercase tracking-wide">Criteria</h3>
            <EvaluationResultCard
              v-for="(c, i) in evaluation.criteria_results"
              :key="i"
              :criterion="c"
              :max-score="evaluation.scoring_scale?.max || 10"
            />
          </div>

          <div v-if="!evaluation" class="card p-5 text-center">
            <p class="text-sm text-slate-400">No evaluation data available.</p>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
