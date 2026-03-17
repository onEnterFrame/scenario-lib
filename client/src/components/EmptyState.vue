<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
})
</script>

<template>
  <div class="flex flex-col items-center justify-center py-16 px-6 text-center">
    <div class="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-100">
      <slot name="icon">
        <div class="h-10 w-10 rounded-full bg-slate-200" />
      </slot>
    </div>
    <h3 class="text-base font-semibold text-slate-900 mb-1">{{ title }}</h3>
    <p v-if="description" class="text-sm text-slate-500 max-w-sm mb-6">{{ description }}</p>
    <slot name="action" />
  </div>
</template>
