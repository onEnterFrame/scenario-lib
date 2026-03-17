<script setup>
import { ref } from 'vue'
import {
  ChevronDownIcon,
  CheckCircleIcon,
  XCircleIcon,
} from '@heroicons/vue/24/solid'
import { ChatBubbleLeftRightIcon } from '@heroicons/vue/24/outline'

defineProps({
  criterion: { type: Object, required: true },
  maxScore: { type: Number, default: 10 },
})

const expanded = ref(false)
</script>

<template>
  <div class="card overflow-hidden">
    <button
      type="button"
      @click="expanded = !expanded"
      class="w-full p-4 text-left hover:bg-slate-50 transition-colors duration-200"
    >
      <div class="flex items-center justify-between gap-4">
        <div class="flex items-center gap-3 min-w-0 flex-1">
          <CheckCircleIcon
            v-if="criterion.passed"
            class="h-5 w-5 text-emerald-500 flex-shrink-0"
          />
          <XCircleIcon v-else class="h-5 w-5 text-rose-500 flex-shrink-0" />

          <span class="text-sm font-medium text-slate-900 truncate">
            {{ criterion.criterion }}
          </span>
        </div>

        <div class="flex items-center gap-3 flex-shrink-0">
          <div class="flex items-center gap-2 w-32">
            <div class="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                :class="[
                  'h-full rounded-full transition-all duration-500',
                  criterion.score / maxScore >= 0.7 ? 'bg-emerald-500' :
                  criterion.score / maxScore >= 0.4 ? 'bg-amber-500' : 'bg-rose-500',
                ]"
                :style="{ width: `${(criterion.score / maxScore) * 100}%` }"
              />
            </div>
            <span class="text-xs font-medium text-slate-600 w-8 text-right">
              {{ criterion.score }}/{{ maxScore }}
            </span>
          </div>

          <ChevronDownIcon
            :class="[
              'h-4 w-4 text-slate-400 transition-transform duration-200',
              expanded && 'rotate-180',
            ]"
          />
        </div>
      </div>
    </button>

    <transition
      enter-active-class="transition-all duration-200 ease-out"
      enter-from-class="max-h-0 opacity-0"
      enter-to-class="max-h-96 opacity-100"
      leave-active-class="transition-all duration-150 ease-in"
      leave-from-class="max-h-96 opacity-100"
      leave-to-class="max-h-0 opacity-0"
    >
      <div v-if="expanded" class="overflow-hidden border-t border-slate-100">
        <div class="p-4 space-y-3">
          <div v-if="criterion.feedback">
            <p class="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Feedback</p>
            <p class="text-sm text-slate-700 leading-relaxed">{{ criterion.feedback }}</p>
          </div>

          <div v-if="criterion.evidence && criterion.evidence.length > 0">
            <p class="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Evidence</p>
            <div class="space-y-2">
              <div
                v-for="(quote, idx) in criterion.evidence"
                :key="idx"
                class="flex items-start gap-2 rounded-lg bg-slate-50 p-3"
              >
                <ChatBubbleLeftRightIcon class="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <p class="text-xs text-slate-600 italic leading-relaxed">"{{ quote }}"</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>
