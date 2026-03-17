<script setup>
import { ref, computed } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import {
  BuildingLibraryIcon,
  PlusCircleIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  Bars3Icon,
  XMarkIcon,
  ChevronRightIcon,
  PresentationChartLineIcon,
  BeakerIcon,
} from '@heroicons/vue/24/outline'

const route = useRoute()
const sidebarOpen = ref(false)

const navGroups = [
  {
    label: 'Build',
    items: [
      { name: 'Library', href: '/', icon: BuildingLibraryIcon, section: 'library' },
      { name: 'Create', href: '/create', icon: PlusCircleIcon, section: 'create' },
    ],
  },
  {
    label: 'Measure',
    items: [
      { name: 'Reports', href: '/reports', icon: ChartBarIcon, section: 'reports' },
      { name: 'Analytics', href: '/analytics', icon: PresentationChartLineIcon, section: 'analytics' },
    ],
  },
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
        class="fixed inset-0 z-40 bg-slate-900/60 lg:hidden"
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
        <!-- Brand -->
        <div class="flex h-16 items-center justify-between px-6">
          <RouterLink to="/" class="flex items-center gap-2" @click="closeSidebar">
            <BeakerIcon class="h-5 w-5 text-indigo-600" />
            <span class="text-lg font-bold text-slate-900 tracking-tight">Scenario Lab</span>
          </RouterLink>
          <button
            @click="closeSidebar"
            class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors duration-200"
          >
            <XMarkIcon class="h-5 w-5" />
          </button>
        </div>

        <!-- Grouped nav -->
        <nav class="px-3 py-2 space-y-6">
          <div v-for="group in navGroups" :key="group.label">
            <p class="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400">{{ group.label }}</p>
            <RouterLink
              v-for="item in group.items"
              :key="item.name"
              :to="item.href"
              @click="closeSidebar"
              :class="[
                currentSection === item.section
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900',
                'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200 mb-0.5',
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
          </div>
        </nav>
      </div>
    </transition>

    <!-- Desktop sidebar -->
    <div class="hidden lg:fixed lg:inset-y-0 lg:z-30 lg:flex lg:w-64 lg:flex-col">
      <div class="flex grow flex-col overflow-y-auto bg-white border-r border-slate-200">
        <!-- Brand -->
        <div class="flex h-16 items-center px-6">
          <RouterLink to="/" class="flex items-center gap-2">
            <BeakerIcon class="h-5 w-5 text-indigo-600" />
            <span class="text-lg font-bold text-slate-900 tracking-tight">Scenario Lab</span>
          </RouterLink>
        </div>

        <!-- Grouped nav -->
        <nav class="flex flex-1 flex-col px-3 py-2">
          <div class="flex flex-1 flex-col space-y-6">
            <div v-for="group in navGroups" :key="group.label">
              <p class="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400">{{ group.label }}</p>
              <ul class="space-y-0.5">
                <li v-for="item in group.items" :key="item.name">
                  <RouterLink
                    :to="item.href"
                    :class="[
                      currentSection === item.section
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900',
                      'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200',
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
            </div>
          </div>

          <div class="mt-auto pb-4">
            <RouterLink
              to="/settings"
              class="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors duration-200"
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
      <div class="sticky top-0 z-20 flex h-14 items-center gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
        <button
          @click="sidebarOpen = true"
          class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors duration-200 lg:hidden"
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
