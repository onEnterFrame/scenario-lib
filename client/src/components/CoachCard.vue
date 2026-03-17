<script setup>
import { AcademicCapIcon } from '@heroicons/vue/24/outline'

defineProps({
  coach: { type: Object, required: true },
  compact: { type: Boolean, default: false },
})

defineEmits(['edit', 'select'])
</script>

<template>
  <div class="card p-5 hover:ring-indigo-300 hover:shadow-sm cursor-pointer transition-all duration-200" @click="$emit('select', coach)">
    <div class="flex items-start gap-3">
      <div class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-50">
        <AcademicCapIcon class="h-5 w-5 text-indigo-600" />
      </div>
      <div class="min-w-0 flex-1">
        <h4 class="text-sm font-semibold text-slate-900 truncate">{{ coach.title }}</h4>
        <p v-if="!compact && coach.description" class="mt-1 text-xs text-slate-500 line-clamp-2">
          {{ coach.description }}
        </p>
        <div class="mt-2 flex flex-wrap items-center gap-2">
          <span class="badge-slate">{{ coach.tone }}</span>
          <span
            :class="[
              'badge',
              coach.strictness === 'high' ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20' :
              coach.strictness === 'medium' ? 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20' :
              'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
            ]"
          >
            {{ coach.strictness }} strictness
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
