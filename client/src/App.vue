<script setup>
import { ref, computed } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import {
  BuildingLibraryIcon,
  PlusCircleIcon,
  PlayCircleIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  Bars3Icon,
  XMarkIcon,
  ChevronRightIcon,
  PresentationChartLineIcon,
} from '@heroicons/vue/24/outline'

const route = useRoute()
const sidebarOpen = ref(false)

const navigation = [
  { name: 'Library', href: '/', icon: BuildingLibraryIcon, section: 'library' },
  { name: 'Create', href: '/create', icon: PlusCircleIcon, section: 'create' },
  { name: 'Sessions', href: '/reports', icon: PlayCircleIcon, section: 'sessions' },
  { name: 'Reports', href: '/reports', icon: ChartBarIcon, section: 'reports' },
  { name: 'Analytics', href: '/analytics', icon: PresentationChartLineIcon, section: 'analytics' },
]

const isFullscreen = computed(() => route.meta.fullscreen)
const currentSection = computed(() => route.meta.section)

const breadcrumbs = computed(() => {
  const crumbs = [{ name: 'Home', href: '/' }]
  if (route.meta.title && route.path !== '/') {
    crumbs.push({ name: route.meta.title, href: route.path })
  }
  return crumbs
})

function closeSidebar() {
  sidebarOpen.value = false
}
</script>

<template>
  <div v-if="isFullscreen" class="h-screen">
    <router-view />
  </div>

  <div v-else class="min-h-screen bg-slate-50">
    <!-- Mobile sidebar overlay -->
    <transition
      enter-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-300"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="sidebarOpen"
        class="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden"
        @click="closeSidebar"
      />
    </transition>

    <!-- Mobile sidebar panel -->
    <transition
      enter-active-class="transition-transform duration-300 ease-out"
      enter-from-class="-translate-x-full"
      enter-to-class="translate-x-0"
      leave-active-class="transition-transform duration-300 ease-in"
      leave-from-class="translate-x-0"
      leave-to-class="-translate-x-full"
    >
      <div
        v-if="sidebarOpen"
        class="fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-xl lg:hidden"
      >
        <div class="flex h-16 items-center justify-between px-6">
          <span class="text-lg font-bold text-slate-900 tracking-tight">Scenario Lab</span>
          <button
            @click="closeSidebar"
            class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all duration-200"
          >
            <XMarkIcon class="h-5 w-5" />
          </button>
        </div>
        <nav class="px-3 py-2">
          <RouterLink
            v-for="item in navigation"
            :key="item.name"
            :to="item.href"
            @click="closeSidebar"
            :class="[
              currentSection === item.section
                ? 'bg-indigo-600 text-white'
                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900',
              'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 mb-1',
            ]"
          >
            <component
              :is="item.icon"
              :class="[
                currentSection === item.section ? 'text-white' : 'text-slate-400 group-hover:text-slate-600',
                'h-5 w-5 flex-shrink-0 transition-colors duration-200',
              ]"
            />
            {{ item.name }}
          </RouterLink>
        </nav>
      </div>
    </transition>

    <!-- Desktop sidebar -->
    <div class="hidden lg:fixed lg:inset-y-0 lg:z-30 lg:flex lg:w-64 lg:flex-col">
      <div class="flex grow flex-col overflow-y-auto bg-white border-r border-slate-200">
        <div class="flex h-16 items-center px-6">
          <span class="text-lg font-bold text-slate-900 tracking-tight">Scenario Lab</span>
        </div>
        <nav class="flex flex-1 flex-col px-3 py-2">
          <ul class="flex flex-1 flex-col gap-1">
            <li v-for="item in navigation" :key="item.name">
              <RouterLink
                :to="item.href"
                :class="[
                  currentSection === item.section
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900',
                  'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                ]"
              >
                <component
                  :is="item.icon"
                  :class="[
                    currentSection === item.section ? 'text-white' : 'text-slate-400 group-hover:text-slate-600',
                    'h-5 w-5 flex-shrink-0 transition-colors duration-200',
                  ]"
                />
                {{ item.name }}
              </RouterLink>
            </li>
          </ul>

          <div class="mt-auto pb-4">
            <RouterLink
              to="/settings"
              class="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-all duration-200"
            >
              <Cog6ToothIcon class="h-5 w-5 text-slate-400 group-hover:text-slate-600 transition-colors duration-200" />
              Settings
            </RouterLink>
          </div>
        </nav>
      </div>
    </div>

    <!-- Main content area -->
    <div class="lg:pl-64">
      <!-- Top bar -->
      <div class="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-slate-200 bg-white/80 backdrop-blur-sm px-4 sm:px-6 lg:px-8">
        <button
          @click="sidebarOpen = true"
          class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all duration-200 lg:hidden"
        >
          <Bars3Icon class="h-6 w-6" />
        </button>

        <!-- Breadcrumbs -->
        <nav class="flex items-center gap-1 text-sm">
          <template v-for="(crumb, index) in breadcrumbs" :key="crumb.href">
            <ChevronRightIcon v-if="index > 0" class="h-4 w-4 text-slate-300 flex-shrink-0" />
            <RouterLink
              :to="crumb.href"
              :class="[
                index === breadcrumbs.length - 1
                  ? 'text-slate-900 font-medium'
                  : 'text-slate-500 hover:text-slate-700 transition-colors duration-200',
              ]"
            >
              {{ crumb.name }}
            </RouterLink>
          </template>
        </nav>
      </div>

      <!-- Page content -->
      <main class="py-8 px-4 sm:px-6 lg:px-8">
        <router-view />
      </main>
    </div>
  </div>
</template>
