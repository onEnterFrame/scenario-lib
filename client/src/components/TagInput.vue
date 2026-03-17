<script setup>
import { ref } from 'vue'
import { XMarkIcon } from '@heroicons/vue/24/solid'

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  placeholder: { type: String, default: 'Type and press Enter to add' },
})

const emit = defineEmits(['update:modelValue'])

const inputValue = ref('')

function addTag() {
  const value = inputValue.value.trim()
  if (value && !props.modelValue.includes(value)) {
    emit('update:modelValue', [...props.modelValue, value])
  }
  inputValue.value = ''
}

function removeTag(index) {
  const updated = [...props.modelValue]
  updated.splice(index, 1)
  emit('update:modelValue', updated)
}

function handleKeydown(event) {
  if (event.key === 'Enter') {
    event.preventDefault()
    addTag()
  }
  if (event.key === 'Backspace' && inputValue.value === '' && props.modelValue.length > 0) {
    removeTag(props.modelValue.length - 1)
  }
}
</script>

<template>
  <div
    class="flex flex-wrap items-center gap-1.5 rounded-lg border-0 py-1.5 px-2.5 ring-1 ring-inset ring-slate-300 focus-within:ring-2 focus-within:ring-indigo-600 transition-all duration-200 bg-white min-h-[42px]"
  >
    <span
      v-for="(tag, index) in modelValue"
      :key="tag"
      class="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-600/20"
    >
      {{ tag }}
      <button
        type="button"
        @click="removeTag(index)"
        class="ml-0.5 rounded hover:bg-indigo-100 transition-colors duration-150"
      >
        <XMarkIcon class="h-3 w-3" />
      </button>
    </span>
    <input
      v-model="inputValue"
      :placeholder="modelValue.length === 0 ? placeholder : ''"
      @keydown="handleKeydown"
      class="flex-1 min-w-[120px] border-0 bg-transparent p-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0"
    />
  </div>
</template>
