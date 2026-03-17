import { defineStore } from 'pinia'
import { api } from '../composables/useApi'

export const useSessionStore = defineStore('session', {
  state: () => ({
    currentSession: null,
    sessions: [],
    evaluationResult: null,
    loading: false,
    error: null,
  }),

  getters: {
    activeSessions: (state) => state.sessions.filter((s) => s.status === 'active'),
    completedSessions: (state) => state.sessions.filter((s) => s.status === 'completed'),

    getSessionById: (state) => (id) => state.sessions.find((s) => s.id === id),

    averageScore: (state) => {
      const scored = state.sessions.filter((s) => s.evaluation_result?.overall_score != null)
      if (scored.length === 0) return null
      const sum = scored.reduce((acc, s) => acc + s.evaluation_result.overall_score, 0)
      return Math.round((sum / scored.length) * 10) / 10
    },

    passRate: (state) => {
      const evaluated = state.sessions.filter((s) => s.evaluation_result?.pass != null)
      if (evaluated.length === 0) return null
      const passed = evaluated.filter((s) => s.evaluation_result.pass).length
      return Math.round((passed / evaluated.length) * 100)
    },
  },

  actions: {
    async createSession(rolePlayId, learnerId = 'default-learner') {
      this.loading = true
      this.error = null
      try {
        const session = await api.post('sessions', { role_play_id: rolePlayId, learner_id: learnerId })
        this.currentSession = session
        this.sessions.push(session)
        return session
      } catch (e) {
        this.error = e.message
        throw e
      } finally {
        this.loading = false
      }
    },

    async completeSession(sessionId, transcript) {
      this.loading = true
      this.error = null
      try {
        const result = await api.post(`sessions/${sessionId}/complete`, { transcript })
        this.evaluationResult = result.evaluationResult || result
        const idx = this.sessions.findIndex((s) => s.id === sessionId)
        if (idx >= 0) {
          this.sessions[idx] = { ...this.sessions[idx], status: 'completed', ...result }
        }
        return result
      } catch (e) {
        this.error = e.message
        throw e
      } finally {
        this.loading = false
      }
    },

    async fetchSession(sessionId) {
      this.loading = true
      this.error = null
      try {
        const session = await api.get(`sessions/${sessionId}`)
        this.currentSession = session
        if (session.evaluation_result) {
          this.evaluationResult = session.evaluation_result
        }
        const idx = this.sessions.findIndex((s) => s.id === sessionId)
        if (idx >= 0) {
          this.sessions[idx] = session
        } else {
          this.sessions.push(session)
        }
        return session
      } catch (e) {
        this.error = e.message
        throw e
      } finally {
        this.loading = false
      }
    },

    async fetchSessions(params = {}) {
      this.loading = true
      this.error = null
      try {
        const query = new URLSearchParams(params).toString()
        const path = query ? `sessions?${query}` : 'sessions'
        this.sessions = await api.get(path)
        return this.sessions
      } catch (e) {
        this.error = e.message
        throw e
      } finally {
        this.loading = false
      }
    },

    clearCurrentSession() {
      this.currentSession = null
      this.evaluationResult = null
    },
  },
})
