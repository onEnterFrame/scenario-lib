import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'library',
    component: () => import('../views/author/RolePlayLibrary.vue'),
    meta: { title: 'Library', section: 'library' },
  },
  {
    path: '/create',
    name: 'create',
    component: () => import('../views/author/CreateRolePlay.vue'),
    meta: { title: 'Create Role Play', section: 'create' },
  },
  {
    path: '/create/from-library',
    name: 'from-library',
    component: () => import('../views/author/BuildFromLibrary.vue'),
    meta: { title: 'Build from Library', section: 'create' },
  },
  {
    path: '/create/from-docs',
    name: 'from-docs',
    component: () => import('../views/author/StartFromDocs.vue'),
    meta: { title: 'Start from Documents', section: 'create' },
  },
  {
    path: '/create/review',
    name: 'review-generation',
    component: () => import('../views/author/AIGenerationReview.vue'),
    meta: { title: 'Review Generated Content', section: 'create' },
  },
  {
    path: '/coaches/:id/edit',
    name: 'edit-coach',
    component: () => import('../views/author/EditCoach.vue'),
    meta: { title: 'Edit Coach', section: 'library' },
  },
  {
    path: '/characters/:id/edit',
    name: 'edit-character',
    component: () => import('../views/author/EditCharacter.vue'),
    meta: { title: 'Edit Character', section: 'library' },
  },
  {
    path: '/scenarios/:id/edit',
    name: 'edit-scenario',
    component: () => import('../views/author/EditScenario.vue'),
    meta: { title: 'Edit Scenario', section: 'library' },
  },
  {
    path: '/evaluations/:id/edit',
    name: 'edit-evaluation',
    component: () => import('../views/author/EditEvaluation.vue'),
    meta: { title: 'Edit Evaluation', section: 'library' },
  },
  {
    path: '/role-plays/:id/preview',
    name: 'preview-roleplay',
    component: () => import('../views/author/PreviewRolePlay.vue'),
    meta: { title: 'Preview Role Play', section: 'library' },
  },
  {
    path: '/role-plays/:id/play',
    name: 'roleplay-launch',
    component: () => import('../views/learner/RolePlayLaunch.vue'),
    meta: { title: 'Role Play', section: 'sessions' },
  },
  {
    path: '/sessions/:id',
    name: 'voice-session',
    component: () => import('../views/learner/VoiceSession.vue'),
    meta: { title: 'Voice Session', section: 'sessions', fullscreen: true },
  },
  {
    path: '/sessions/:id/complete',
    name: 'session-complete',
    component: () => import('../views/learner/SessionComplete.vue'),
    meta: { title: 'Session Complete', section: 'sessions' },
  },
  {
    path: '/sessions/:id/feedback',
    name: 'feedback',
    component: () => import('../views/learner/FeedbackView.vue'),
    meta: { title: 'Feedback', section: 'sessions' },
  },
  {
    path: '/reports',
    name: 'reports',
    component: () => import('../views/admin/SessionReport.vue'),
    meta: { title: 'Session Reports', section: 'reports' },
  },
  {
    path: '/reports/:id',
    name: 'transcript',
    component: () => import('../views/admin/TranscriptViewer.vue'),
    meta: { title: 'Transcript', section: 'reports' },
  },
  {
    path: '/analytics',
    name: 'analytics',
    component: () => import('../views/admin/AnalyticsDashboard.vue'),
    meta: { title: 'Analytics', section: 'reports' },
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.beforeEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} - Scenario Lab` : 'Scenario Lab'
})

export default router
