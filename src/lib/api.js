import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://meta-ptze.onrender.com'

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 25000,
})

/**
 * Builds query params from a range object.
 * range = { preset: 'last_30d' } OR { since: '2026-06-01', until: '2026-07-01' }
 */
function rangeParams(range) {
  if (!range) return {}
  if (range.since && range.until) return { since: range.since, until: range.until }
  return { date_preset: range.preset || 'last_30d' }
}

export async function fetchHealth() {
  const { data } = await client.get('/api/health')
  return data
}

export async function fetchCombined(range) {
  const { data } = await client.get('/api/combined', { params: rangeParams(range) })
  return data
}

export async function fetchPlatform(platform, range) {
  const { data } = await client.get(`/api/${platform}`, { params: rangeParams(range) })
  return data
}

export { BASE_URL }
