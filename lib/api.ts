// API client for communicating with the Python backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export const api = {
  // Cases
  async getCases() {
    const response = await fetch(`${API_BASE_URL}/api/cases`, { cache: 'no-store' })
    if (!response.ok) throw new Error('Failed to fetch cases')
    return response.json()
  },

  async createCase(caseData: any) {
    const response = await fetch(`${API_BASE_URL}/api/cases`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(caseData),
      cache: 'no-store'
    })
    if (!response.ok) throw new Error('Failed to create case')
    return response.json()
  },

  async getCase(caseId: string) {
    const response = await fetch(`${API_BASE_URL}/api/cases/${caseId}`, { cache: 'no-store' })
    if (!response.ok) throw new Error('Failed to fetch case')
    return response.json()
  },

  async analyzeCase(caseId: string) {
    const response = await fetch(`${API_BASE_URL}/api/cases/${caseId}/analyze`, {
      method: 'POST',
      cache: 'no-store'
    })
    if (!response.ok) throw new Error('Failed to analyze case')
    return response.json()
  },

  // Evidence
  async getEvidence() {
    const response = await fetch(`${API_BASE_URL}/api/evidence`, { cache: 'no-store' })
    if (!response.ok) throw new Error('Failed to fetch evidence')
    return response.json()
  },

  async createEvidence(evidenceData: any) {
    const response = await fetch(`${API_BASE_URL}/api/evidence`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(evidenceData),
      cache: 'no-store'
    })
    if (!response.ok) throw new Error('Failed to create evidence')
    return response.json()
  },

  async processEvidence(evidenceId: string) {
    const response = await fetch(`${API_BASE_URL}/api/evidence/${evidenceId}/process`, {
      method: 'POST',
      cache: 'no-store'
    })
    if (!response.ok) throw new Error('Failed to process evidence')
    return response.json()
  },

  // Alerts
  async getAlerts() {
    const response = await fetch(`${API_BASE_URL}/api/alerts`, { cache: 'no-store' })
    if (!response.ok) throw new Error('Failed to fetch alerts')
    return response.json()
  },

  async createAlert(alertData: any) {
    const response = await fetch(`${API_BASE_URL}/api/alerts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(alertData),
      cache: 'no-store'
    })
    if (!response.ok) throw new Error('Failed to create alert')
    return response.json()
  },

  // Patterns
  async detectPatterns() {
    const response = await fetch(`${API_BASE_URL}/api/patterns/detect`, { cache: 'no-store' })
    if (!response.ok) throw new Error('Failed to detect patterns')
    return response.json()
  },

  // Chat
  async sendMessage(message: string, caseId?: string) {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_message: message,
        case_id: caseId,
        ai_response: '',
      }),
      cache: 'no-store'
    })
    if (!response.ok) throw new Error('Failed to send message')
    return response.json()
  },

  // Analytics
  async getAnalyticsSummary() {
    const response = await fetch(`${API_BASE_URL}/api/analytics/summary`, { cache: 'no-store' })
    if (!response.ok) throw new Error('Failed to fetch analytics')
    return response.json()
  },

  // File Upload
  async uploadFile(caseId: string | number, file: File) {
    const formData = new FormData()
    formData.append('file', file)
    const response = await fetch(`${API_BASE_URL}/api/upload/${caseId}/`, {
      method: 'POST',
      body: formData,
      cache: 'no-store'
    })
    if (!response.ok) throw new Error('File upload failed')
    return response.json()
  },
}
