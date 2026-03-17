import { defineStore } from 'pinia'
import { api } from '../composables/useApi'

export const useAuthoringStore = defineStore('authoring', {
  state: () => ({
    coaches: [],
    characters: [],
    scenarios: [],
    evaluationGuidances: [],
    rolePlays: [],
    generatedContent: null,
    loading: false,
    error: null,
  }),

  getters: {
    publishedRolePlays: (state) => state.rolePlays.filter((rp) => rp.status === 'published'),
    draftRolePlays: (state) => state.rolePlays.filter((rp) => rp.status === 'draft'),
    archivedRolePlays: (state) => state.rolePlays.filter((rp) => rp.status === 'archived'),

    getCoachById: (state) => (id) => state.coaches.find((c) => c.id === id),
    getCharacterById: (state) => (id) => state.characters.find((c) => c.id === id),
    getScenarioById: (state) => (id) => state.scenarios.find((s) => s.id === id),
    getEvaluationById: (state) => (id) => state.evaluationGuidances.find((e) => e.id === id),
    getRolePlayById: (state) => (id) => state.rolePlays.find((rp) => rp.id === id),
  },

  actions: {
    async fetchAll() {
      this.loading = true
      this.error = null
      try {
        const [coaches, characters, scenarios, evaluations, rolePlays] = await Promise.all([
          api.get('coaches'),
          api.get('characters'),
          api.get('scenarios'),
          api.get('evaluation-guidances'),
          api.get('role-plays'),
        ])
        this.coaches = coaches
        this.characters = characters
        this.scenarios = scenarios
        this.evaluationGuidances = evaluations
        this.rolePlays = rolePlays
      } catch (e) {
        this.error = e.message
      } finally {
        this.loading = false
      }
    },

    // Coach CRUD
    async fetchCoaches() {
      this.coaches = await api.get('coaches')
    },
    async fetchCoach(id) {
      return api.get(`coaches/${id}`)
    },
    async createCoach(data) {
      const coach = await api.post('coaches', data)
      this.coaches.push(coach)
      return coach
    },
    async updateCoach(id, data) {
      const coach = await api.put(`coaches/${id}`, data)
      const idx = this.coaches.findIndex((c) => c.id === id)
      if (idx >= 0) this.coaches[idx] = coach
      return coach
    },
    async deleteCoach(id) {
      await api.del(`coaches/${id}`)
      this.coaches = this.coaches.filter((c) => c.id !== id)
    },

    // Character CRUD
    async fetchCharacters() {
      this.characters = await api.get('characters')
    },
    async fetchCharacter(id) {
      return api.get(`characters/${id}`)
    },
    async createCharacter(data) {
      const character = await api.post('characters', data)
      this.characters.push(character)
      return character
    },
    async updateCharacter(id, data) {
      const character = await api.put(`characters/${id}`, data)
      const idx = this.characters.findIndex((c) => c.id === id)
      if (idx >= 0) this.characters[idx] = character
      return character
    },
    async deleteCharacter(id) {
      await api.del(`characters/${id}`)
      this.characters = this.characters.filter((c) => c.id !== id)
    },

    // Scenario CRUD
    async fetchScenarios() {
      this.scenarios = await api.get('scenarios')
    },
    async fetchScenario(id) {
      return api.get(`scenarios/${id}`)
    },
    async createScenario(data) {
      const scenario = await api.post('scenarios', data)
      this.scenarios.push(scenario)
      return scenario
    },
    async updateScenario(id, data) {
      const scenario = await api.put(`scenarios/${id}`, data)
      const idx = this.scenarios.findIndex((s) => s.id === id)
      if (idx >= 0) this.scenarios[idx] = scenario
      return scenario
    },
    async deleteScenario(id) {
      await api.del(`scenarios/${id}`)
      this.scenarios = this.scenarios.filter((s) => s.id !== id)
    },

    // Evaluation Guidance CRUD
    async fetchEvaluationGuidances() {
      this.evaluationGuidances = await api.get('evaluation-guidances')
    },
    async fetchEvaluationGuidance(id) {
      return api.get(`evaluation-guidances/${id}`)
    },
    async createEvaluationGuidance(data) {
      const eval_ = await api.post('evaluation-guidances', data)
      this.evaluationGuidances.push(eval_)
      return eval_
    },
    async updateEvaluationGuidance(id, data) {
      const eval_ = await api.put(`evaluation-guidances/${id}`, data)
      const idx = this.evaluationGuidances.findIndex((e) => e.id === id)
      if (idx >= 0) this.evaluationGuidances[idx] = eval_
      return eval_
    },
    async deleteEvaluationGuidance(id) {
      await api.del(`evaluation-guidances/${id}`)
      this.evaluationGuidances = this.evaluationGuidances.filter((e) => e.id !== id)
    },

    // Role Play CRUD
    async fetchRolePlays() {
      this.rolePlays = await api.get('role-plays')
    },
    async fetchRolePlay(id) {
      return api.get(`role-plays/${id}`)
    },
    async createRolePlay(data) {
      const rp = await api.post('role-plays', data)
      this.rolePlays.push(rp)
      return rp
    },
    async updateRolePlay(id, data) {
      const rp = await api.put(`role-plays/${id}`, data)
      const idx = this.rolePlays.findIndex((r) => r.id === id)
      if (idx >= 0) this.rolePlays[idx] = rp
      return rp
    },
    async publishRolePlay(id) {
      const rp = await api.post(`role-plays/${id}/publish`)
      const idx = this.rolePlays.findIndex((r) => r.id === id)
      if (idx >= 0) this.rolePlays[idx] = rp
      return rp
    },

    // AI Generation
    async generateFromDocs(data) {
      this.loading = true
      this.error = null
      try {
        const result = await api.post('generate/from-docs', data)
        this.generatedContent = result
        return result
      } catch (e) {
        this.error = e.message
        throw e
      } finally {
        this.loading = false
      }
    },

    clearGeneratedContent() {
      this.generatedContent = null
    },
  },
})
