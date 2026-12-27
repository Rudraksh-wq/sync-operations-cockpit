async function request(path, options = {}) {
  let response
  try {
    response = await fetch(path, { ...options, signal: AbortSignal.timeout(8000) })
  } catch {
    throw new Error('Cannot reach the server')
  }

  const body = await response.json().catch(() => null)

  if (!response.ok || body === null) {
    const error = new Error(body?.detail ?? `Server error (${response.status})`)
    error.status = response.status
    throw error
  }

  return body
}

export function fetchSummary() {
  return request('/api/summary')
}

export function fetchRecords({ status, search, page, limit }) {
  const params = new URLSearchParams({ page, limit })
  if (status) params.set('status', status)
  if (search) params.set('search', search)
  return request(`/api/records?${params}`)
}

export function approveRecord(id) {
  return request(`/api/records/${id}/approve`, { method: 'POST' })
}
