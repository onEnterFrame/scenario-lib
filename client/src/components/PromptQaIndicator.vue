<script setup>
import { computed, ref } from 'vue'
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
  ChevronDownIcon,
} from '@heroicons/vue/24/solid'

const props = defineProps({
  qualityScore: { type: Number, default: null },
  isUsable: { type: Boolean, default: null },
  issues: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
})

const expanded = ref(false)

const qualityLevel = computed(() => {
  if (props.qualityScore === null) return null
  if (props.qualityScore >= 0.8) return 'strong'
  if (props.qualityScore >= 0.5) return 'usable'
  return 'weak'
})

const config = computed(() => {
  const levels = {
    strong: {
      label: 'Strong',
      icon: CheckCircleIcon,
      dotClass: 'bg-emerald-500',
      textClass: 'text-emerald-700',
      bgClass: 'bg-emerald-50',
      ringClass: 'ring-emerald-600/20',
    },
    usable: {
      label: 'Usable',
      icon: ExclamationTriangleIcon,
      dotClass: 'bg-amber-500',
      textClass: 'text-amber-700',
      bgClass: 'bg-amber-50',
      ringClass: 'ring-amber-600/20',
    },
    weak: {
      label: 'Weak',
      icon: XCircleIcon,
      dotClass: 'bg-rose-500',
      textClass: 'text-rose-700',
      bgClass: 'bg-rose-50',
      ringClass: 'ring-rose-600/20',
    },
  }
  return qualityLevel.value ? levels[qualityLevel.value] : null
})
</script>

<template>
  <div v-if="loading" class="flex items-center gap-2 text-sm text-slate-500">
    <div class="h-2 w-2 rounded-full bg-slate-300 animate-pulse" />
    Analyzing prompt quality...
  </div>

  <div v-else-if="config" class="space-y-2">
    <button
      type="button"
      @click="expanded = !expanded"
      :class="[
        'inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset transition-all duration-200',
        config.bgClass,
        config.textClass,
        config.ringClass,
      ]"
    >
      <span :class="['h-2 w-2 rounded-full', config.dotClass]" />
      {{ config.label }}
      <ChevronDownIcon
        v-if="issues.length > 0"
        :class="['h-3 w-3 transition-transform duration-200', expanded && 'rotate-180']"
      />
    </button>

    <transition
      enter-active-class="transition-all duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-1"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-all duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-1"
    >
      <ul v-if="expanded && issues.length > 0" class="space-y-1 pl-1">
        <li
          v-for="(issue, index) in issues"
          :key="index"
          class="flex items-start gap-2 text-xs text-slate-600"
        >
          <ExclamationTriangleIcon class="h-3.5 w-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
          {{ issue }}
        </li>
      </ul>
    </transition>
  </div>
</template>
