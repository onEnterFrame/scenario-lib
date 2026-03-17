import { ref } from 'vue'

class ApiError extends Error {
  constructor(message, status, data) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

const API_BASE = import.meta.env.VITE_API_URL || '/api'

async function request(method, path, body = null) {
  const url = `${API_BASE}/${path.replace(/^\//, '')}`

  const options = {
    method,
    headers: {},
  }

  if (body !== null && body !== undefined) {
    if (body instanceof FormData) {
      options.body = body
    } else {
      options.headers['Content-Type'] = 'application/json'
      options.body = JSON.stringify(body)
    }
  }

  const response = await fetch(url, options)

  if (!response.ok) {
    let data = null
    try {
      data = await response.json()
    } catch {
      /* ignore parse error */
    }
    throw new ApiError(
      data?.error || data?.message || `Request failed with status ${response.status}`,
      response.status,
      data
    )
  }

  if (response.status === 204) {
    return null
  }

  return response.json()
}

export function useApi() {
  const loading = ref(false)
  const error = ref(null)

  async function withLoading(fn) {
    loading.value = true
    error.value = null
    try {
      const result = await fn()
      return result
    } catch (e) {
      error.value = e.message || 'An unexpected error occurred'
      throw e
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    error,

    get: (path) => withLoading(() => request('GET', path)),
    post: (path, body) => withLoading(() => request('POST', path, body)),
    put: (path, body) => withLoading(() => request('PUT', path, body)),
    del: (path) => withLoading(() => request('DELETE', path)),
  }
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  del: (path) => request('DELETE', path),
}
