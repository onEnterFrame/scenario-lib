<script setup>
import { useRouter } from 'vue-router'
import {
  HandRaisedIcon,
  DocumentTextIcon,
  ArrowRightIcon,
} from '@heroicons/vue/24/outline'

const router = useRouter()

const options = [
  {
    title: 'Build from Library',
    description:
      'Select from existing coaches, characters, and scenarios to assemble a new role play.',
    icon: HandRaisedIcon,
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
    ringHover: 'hover:ring-indigo-300',
    href: '/create/from-library',
  },
  {
    title: 'Start from Documents',
    description:
      'Upload documents or describe what you need, and AI will generate coaches, characters, and scenarios for you.',
    icon: DocumentTextIcon,
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet-600',
    ringHover: 'hover:ring-violet-300',
    href: '/create/from-docs',
  },
]
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-8">
    <!-- Header -->
    <div class="text-center">
      <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Create a Role Play</h1>
      <p class="mt-2 text-sm text-slate-500">
        Choose how you want to build your new learning scenario.
      </p>
    </div>

    <!-- Option Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
      <button
        v-for="option in options"
        :key="option.title"
        @click="router.push(option.href)"
        :class="[
          'card p-8 text-left group cursor-pointer hover:shadow-md transition-all duration-200',
          option.ringHover,
        ]"
      >
        <div
          :class="[
            'flex h-14 w-14 items-center justify-center rounded-xl mb-5',
            option.iconBg,
          ]"
        >
          <component
            :is="option.icon"
            :class="['h-7 w-7', option.iconColor]"
          />
        </div>

        <h3 class="text-lg font-semibold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors duration-200">
          {{ option.title }}
        </h3>

        <p class="text-sm text-slate-500 leading-relaxed mb-6">
          {{ option.description }}
        </p>

        <span class="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 group-hover:gap-2.5 transition-all duration-200">
          Get started
          <ArrowRightIcon class="h-4 w-4" />
        </span>
      </button>
    </div>
  </div>
</template>
