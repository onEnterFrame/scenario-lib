<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSessionStore } from '../../stores/session'
import EvaluationResultCard from '../../components/EvaluationResultCard.vue'
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
  DocumentTextIcon,
  ArrowDownTrayIcon,
  ChevronDownIcon,
} from '@heroicons/vue/24/outline'
import {
  CheckCircleIcon as CheckCircleSolid,
  XCircleIcon as XCircleSolid,
} from '@heroicons/vue/24/solid'

const route = useRoute()
const router = useRouter()
const sessionStore = useSessionStore()

const loading = ref(true)
const revealed = ref(false)
const exportMenuOpen = ref(false)

const session = ref(null)
const evaluation = ref(null)

const scorePercentage = computed(() => {
  if (!evaluation.value?.overall_score) return 0
  const scale = evaluation.value.scoring_scale || { max: 10 }
  return Math.round((evaluation.value.overall_score / (scale.max || 10)) * 100)
})

const scoreColor = computed(() => {
  if (scorePercentage.value >= 70) return 'text-emerald-600'
  if (scorePercentage.value >= 40) return 'text-amber-600'
  return 'text-rose-600'
})

const scoreTrackColor = computed(() => {
  if (scorePercentage.value >= 70) return 'stroke-emerald-500'
  if (scorePercentage.value >= 40) return 'stroke-amber-500'
  return 'stroke-rose-500'
})

const circumference = 2 * Math.PI * 54

const dashOffset = computed(() => {
  return circumference - (scorePercentage.value / 100) * circumference
})

onMounted(async () => {
  try {
    const s = await sessionStore.fetchSession(route.params.id)
    session.value = s
    evaluation.value = s.evaluation_result
  } catch {
    // Error handled
  } finally {
    loading.value = false
    // Trigger staggered reveal after data arrives
    setTimeout(() => { revealed.value = true }, 100)
  }
})

function tryAgain() {
  if (session.value?.role_play_id) {
    router.push(`/role-plays/${session.value.role_play_id}/play`)
  }
}
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-8">
    <!-- Loading -->
    <div v-if="loading" class="space-y-6">
      <div class="card p-8 flex flex-col items-center">
        <div class="skeleton h-32 w-32 rounded-full" />
        <div class="skeleton h-6 w-24 mt-4" />
        <div class="skeleton h-4 w-48 mt-2" />
      </div>
      <div class="card p-6">
        <div class="skeleton h-4 w-full" />
        <div class="skeleton h-4 w-3/4 mt-2" />
      </div>
    </div>

    <template v-else-if="evaluation">
      <!-- Score Hero -->
      <div class="card p-8 text-center">
        <div class="flex flex-col items-center">
          <!-- Circular Score -->
          <div class="relative h-36 w-36 mb-4">
            <svg class="h-36 w-36 -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="54" fill="none" stroke-width="8" class="stroke-slate-100" />
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                stroke-width="8"
                stroke-linecap="round"
                :class="scoreTrackColor"
                :stroke-dasharray="circumference"
                :stroke-dashoffset="dashOffset"
                style="transition: stroke-dashoffset 1s ease-out"
              />
            </svg>
            <div class="absolute inset-0 flex flex-col items-center justify-center">
              <span :class="['text-3xl font-bold', scoreColor]">
                {{ evaluation.overall_score || 0 }}
              </span>
              <span class="text-xs text-slate-400">
                out of {{ evaluation.scoring_scale?.max || 10 }}
              </span>
            </div>
          </div>

          <!-- Pass/Fail Badge -->
          <div v-if="evaluation.pass != null" class="mb-4">
            <span
              v-if="evaluation.pass"
              class="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
            >
              <CheckCircleSolid class="h-4 w-4" />
              Passed
            </span>
            <span
              v-else
              class="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-4 py-1.5 text-sm font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/20"
            >
              <XCircleSolid class="h-4 w-4" />
              Not Passed
            </span>
          </div>

          <!-- Summary -->
          <p v-if="evaluation.summary" class="text-sm text-slate-600 leading-relaxed max-w-lg">
            {{ evaluation.summary }}
          </p>
        </div>
      </div>

      <!-- Strengths & Missed Opportunities -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Strengths -->
        <div v-if="evaluation.strengths?.length" class="card p-6">
          <h3 class="text-sm font-semibold text-slate-900 mb-4">Strengths</h3>
          <ul class="space-y-3">
            <li
              v-for="(strength, i) in evaluation.strengths"
              :key="i"
              class="flex items-start gap-2.5"
              :class="revealed ? 'animate-fade-in-up' : 'opacity-0'"
              :style="revealed ? { animationDelay: `${i * 120}ms` } : {}"
            >
              <CheckCircleIcon class="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
              <span class="text-sm text-slate-700 leading-relaxed">{{ strength }}</span>
            </li>
          </ul>
        </div>

        <!-- Missed Opportunities -->
        <div v-if="evaluation.missed_opportunities?.length" class="card p-6">
          <h3 class="text-sm font-semibold text-slate-900 mb-4">Areas for Improvement</h3>
          <ul class="space-y-3">
            <li
              v-for="(item, i) in evaluation.missed_opportunities"
              :key="i"
              class="flex items-start gap-2.5"
              :class="revealed ? 'animate-fade-in-up' : 'opacity-0'"
              :style="revealed ? { animationDelay: `${(i + (evaluation.strengths?.length || 0)) * 120}ms` } : {}"
            >
              <ExclamationTriangleIcon class="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" />
              <span class="text-sm text-slate-700 leading-relaxed">{{ item }}</span>
            </li>
          </ul>
        </div>
      </div>

      <!-- Criteria Breakdown -->
      <div v-if="evaluation.criteria_results?.length" class="space-y-4">
        <h3 class="text-sm font-semibold text-slate-900">Detailed Criteria Breakdown</h3>
        <div class="space-y-3">
          <EvaluationResultCard
            v-for="(criterion, i) in evaluation.criteria_results"
            :key="i"
            :criterion="criterion"
            :max-score="evaluation.scoring_scale?.max || 10"
          />
        </div>
      </div>

      <!-- Actions -->
      <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200">
        <div class="flex items-center gap-3">
          <button @click="tryAgain" class="btn-primary">
            <ArrowPathIcon class="h-4 w-4" />
            Try Again
          </button>
          <router-link
            :to="`/reports/${route.params.id}`"
            class="btn-secondary"
          >
            <DocumentTextIcon class="h-4 w-4" />
            View Transcript
          </router-link>
        </div>

        <!-- Export Dropdown -->
        <div class="relative">
          <button
            @click="exportMenuOpen = !exportMenuOpen"
            class="btn-secondary"
          >
            <ArrowDownTrayIcon class="h-4 w-4" />
            Export
            <ChevronDownIcon class="h-3 w-3" />
          </button>
          <transition
            enter-active-class="transition ease-out duration-100"
            enter-from-class="transform opacity-0 scale-95"
            enter-to-class="transform opacity-100 scale-100"
            leave-active-class="transition ease-in duration-75"
            leave-from-class="transform opacity-100 scale-100"
            leave-to-class="transform opacity-0 scale-95"
          >
            <div
              v-if="exportMenuOpen"
              class="absolute right-0 bottom-full mb-2 w-48 rounded-xl bg-white ring-1 ring-slate-200 shadow-lg py-1 z-10"
            >
              <button class="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors duration-150">
                SCORM Package
              </button>
              <button class="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors duration-150">
                xAPI Statement
              </button>
              <button class="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors duration-150">
                JSON Export
              </button>
            </div>
          </transition>
        </div>
      </div>
    </template>

    <!-- No Evaluation -->
    <div v-else class="card p-8 text-center">
      <p class="text-slate-500">No evaluation results available for this session.</p>
      <button @click="router.push('/')" class="btn-primary mt-4">Return to Library</button>
    </div>
  </div>
</template>
