import axios from 'axios'

// Set VITE_API_BASE_URL in .env (local) or as an env var on Vercel (production)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

export async function runAlgorithm(menPreferences, womenPreferences) {
  try {
    const response = await client.post('/run-algorithm', {
      men_preferences: menPreferences,
      women_preferences: womenPreferences,
    })
    return { data: response.data, error: null }
  } catch (err) {
    const message =
      err.response?.data?.detail ||
      err.message ||
      'Unexpected error contacting the server.'
    return { data: null, error: message }
  }
}

export async function getSampleData() {
  try {
    const response = await client.get('/sample')
    return { data: response.data, error: null }
  } catch (err) {
    return { data: null, error: err.message }
  }
}

export async function checkHealth() {
  try {
    const response = await client.get('/health')
    return response.data.status === 'ok'
  } catch {
    return false
  }
}

export default client
