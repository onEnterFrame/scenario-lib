<script setup>
import { UserCircleIcon } from '@heroicons/vue/24/outline'

defineProps({
  character: { type: Object, required: true },
  compact: { type: Boolean, default: false },
})

defineEmits(['edit', 'select'])
</script>

<template>
  <div class="card p-5 hover:ring-indigo-300 hover:shadow-sm cursor-pointer transition-all duration-200" @click="$emit('select', character)">
    <div class="flex items-start gap-3">
      <div class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-violet-50">
        <UserCircleIcon class="h-5 w-5 text-violet-600" />
      </div>
      <div class="min-w-0 flex-1">
        <h4 class="text-sm font-semibold text-slate-900 truncate">{{ character.name }}</h4>
        <p class="text-xs text-slate-500">{{ character.role }}</p>
        <p v-if="!compact" class="mt-1.5 text-xs text-slate-500 line-clamp-2">
          {{ character.personality }}
        </p>
        <div class="mt-2 flex flex-wrap items-center gap-2">
          <span class="badge-slate">{{ character.emotional_baseline || character.emotionalBaseline }}</span>
          <span class="badge-indigo">{{ character.communication_style || character.communicationStyle }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
