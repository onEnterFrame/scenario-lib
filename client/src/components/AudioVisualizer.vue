<script setup>
defineProps({
  active: { type: Boolean, default: false },
})
</script>

<template>
  <div class="flex items-end justify-center gap-1.5 h-32">
    <div
      v-for="i in 7"
      :key="i"
      :class="[
        'w-2 rounded-full transition-all duration-300',
        active
          ? 'bg-indigo-500 animate-visualizer'
          : 'bg-slate-200 h-3',
      ]"
      :style="active ? {
        animationDelay: `${(i - 1) * 120}ms`,
        animationDuration: `${800 + (i % 3) * 200}ms`,
      } : {}"
    />
  </div>
</template>

<style scoped>
@keyframes visualizer {
  0%, 100% {
    height: 12px;
    opacity: 0.5;
  }
  25% {
    height: 80px;
    opacity: 0.9;
  }
  50% {
    height: 48px;
    opacity: 0.7;
  }
  75% {
    height: 96px;
    opacity: 1;
  }
}

.animate-visualizer {
  animation: visualizer 1s ease-in-out infinite;
}
</style>
