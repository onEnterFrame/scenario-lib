<script setup>
import { ref, watch, nextTick } from 'vue'
import { UserCircleIcon, CpuChipIcon } from '@heroicons/vue/24/solid'

const props = defineProps({
  messages: { type: Array, default: () => [] },
  autoScroll: { type: Boolean, default: true },
  characterName: { type: String, default: 'Character' },
})

const scrollContainer = ref(null)

watch(
  () => props.messages.length,
  async () => {
    if (props.autoScroll && scrollContainer.value) {
      await nextTick()
      scrollContainer.value.scrollTop = scrollContainer.value.scrollHeight
    }
  }
)

function formatTime(timestamp) {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}
</script>

<template>
  <div ref="scrollContainer" class="flex-1 overflow-y-auto space-y-4 p-4">
    <div v-if="messages.length === 0" class="flex items-center justify-center h-full text-sm text-slate-400">
      Conversation will appear here...
    </div>

    <div
      v-for="message in messages"
      :key="message.id || message.timestamp"
      :class="[
        'flex gap-3 transition-all duration-300',
        message.speaker === 'learner' ? 'flex-row-reverse' : '',
      ]"
    >
      <div
        :class="[
          'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full',
          message.speaker === 'learner' ? 'bg-indigo-100' : 'bg-violet-100',
        ]"
      >
        <UserCircleIcon v-if="message.speaker === 'learner'" class="h-5 w-5 text-indigo-600" />
        <CpuChipIcon v-else class="h-5 w-5 text-violet-600" />
      </div>

      <div
        :class="[
          'max-w-[75%] rounded-xl px-4 py-2.5',
          message.speaker === 'learner'
            ? 'bg-indigo-600 text-white'
            : 'bg-white ring-1 ring-slate-200 text-slate-900',
        ]"
      >
        <p class="text-sm font-medium mb-0.5">
          {{ message.speaker === 'learner' ? 'You' : characterName }}
        </p>
        <p :class="['text-sm leading-relaxed', message.speaker === 'learner' ? 'text-indigo-50' : 'text-slate-600']">
          {{ message.text }}
          <span v-if="!message.isFinal" class="inline-block w-1.5 h-4 bg-current animate-pulse ml-0.5 rounded-sm opacity-50" />
        </p>
        <p
          :class="[
            'text-[10px] mt-1',
            message.speaker === 'learner' ? 'text-indigo-200' : 'text-slate-400',
          ]"
        >
          {{ formatTime(message.timestamp) }}
        </p>
      </div>
    </div>
  </div>
</template>
