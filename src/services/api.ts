const API_BASE_URL = 'http://localhost:8000/api'

export interface PatrolRecord {
  PatrolID: number
  Location: string
  Description?: string
  CreatedAt: string
  UserName: string
  DetectionResults?: string
}

export interface DetectionResult {
  detected_objects: Array<{
    class: string
    confidence: number
    bbox: number[]
  }>
  total_fans_detected: number
}

class ApiService {
  async getPatrolHistory(): Promise<PatrolRecord[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/history`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error fetching patrol history:', error)
      throw new Error('Failed to fetch patrol history')
    }
  }

  formatDateTime(dateTimeString: string): string {
    try {
      const date = new Date(dateTimeString)
      return date.toLocaleString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch (error) {
      return dateTimeString
    }
  }

  parseDetectionResults(detectionResults?: string): DetectionResult | null {
    if (!detectionResults) return null

    try {
      return JSON.parse(detectionResults)
    } catch (error) {
      console.error('Error parsing detection results:', error)
      return null
    }
  }

  highlightDetectionText(text: string, detectionResults?: string): string {
    if (!detectionResults) return text

    try {
      const results: DetectionResult = JSON.parse(detectionResults)
      let highlightedText = text

      results.detected_objects.forEach((obj, index) => {
        if (obj.class.toLowerCase() === 'fan') {
          const highlightClass = `bg-yellow-200 text-yellow-800 px-1 rounded`
          highlightedText = highlightedText.replace(
            new RegExp(obj.class, 'gi'),
            `<span class="${highlightClass}">${obj.class}</span>`
          )
        }
      })

      return highlightedText
    } catch (error) {
      return text
    }
  }
}

export const apiService = new ApiService()
