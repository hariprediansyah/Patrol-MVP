import React, { useState, useEffect } from 'react'
import { apiService, PatrolRecord } from '../services/api'
import { Search, RefreshCw, Eye, Calendar, MapPin, User } from 'lucide-react'

const PatrolDashboard: React.FC = () => {
  const [patrolHistory, setPatrolHistory] = useState<PatrolRecord[]>([])
  const [filteredHistory, setFilteredHistory] = useState<PatrolRecord[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState<string>('')

  useEffect(() => {
    loadPatrolHistory()
  }, [])

  useEffect(() => {
    // Filter patrol history based on search term
    const filtered = patrolHistory.filter(
      (patrol) =>
        patrol.Location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patrol.UserName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (patrol.Description && patrol.Description.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    setFilteredHistory(filtered)
  }, [patrolHistory, searchTerm])

  const loadPatrolHistory = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await apiService.getPatrolHistory()
      setPatrolHistory(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const renderDetectionResults = (detectionResults?: string) => {
    if (!detectionResults) {
      return <span className='text-gray-400'>No detection data</span>
    }

    try {
      const results = JSON.parse(detectionResults)
      if (results.detected_objects && results.detected_objects.length > 0) {
        return (
          <div className='space-y-1'>
            {results.detected_objects.map((obj: any, index: number) => (
              <div key={index} className='flex items-center gap-2 text-sm'>
                <span className='px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium'>
                  {obj.class}
                </span>
                <span className='text-gray-600'>{Math.round(obj.confidence * 100)}%</span>
              </div>
            ))}
          </div>
        )
      }
      return <span className='text-gray-400'>No objects detected</span>
    } catch (error) {
      return <span className='text-red-400'>Error parsing detection data</span>
    }
  }

  if (loading) {
    return (
      <div className='min-h-screen bg-gray-50 flex items-center justify-center'>
        <div className='text-center'>
          <RefreshCw className='w-8 h-8 animate-spin mx-auto text-primary-600' />
          <p className='mt-2 text-gray-600'>Loading patrol history...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className='min-h-screen bg-gray-50 flex items-center justify-center'>
        <div className='text-center'>
          <div className='bg-red-100 text-red-800 p-4 rounded-lg max-w-md'>
            <p className='font-medium'>Error loading patrol history</p>
            <p className='text-sm mt-1'>{error}</p>
            <button
              onClick={loadPatrolHistory}
              className='mt-3 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors'>
              Try Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      {/* Header */}
      <div className='bg-white shadow-sm border-b'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='flex justify-between items-center py-6'>
            <div>
              <h1 className='text-3xl font-bold text-gray-900'>Smart Patrol Dashboard</h1>
              <p className='mt-1 text-gray-600'>Monitor patrol activities and detection results</p>
            </div>
            <button
              onClick={loadPatrolHistory}
              className='inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50'>
              <RefreshCw className='w-4 h-4 mr-2' />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6'>
        <div className='relative'>
          <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
            <Search className='h-5 w-5 text-gray-400' />
          </div>
          <input
            type='text'
            placeholder='Search by location, user, or description...'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className='block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500'
          />
        </div>
      </div>

      {/* Content */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8'>
        {filteredHistory.length === 0 ? (
          <div className='text-center py-12'>
            <Eye className='mx-auto h-12 w-12 text-gray-400' />
            <h3 className='mt-2 text-sm font-medium text-gray-900'>No patrol records</h3>
            <p className='mt-1 text-sm text-gray-500'>
              {searchTerm ? 'No records match your search.' : 'No patrol records found.'}
            </p>
          </div>
        ) : (
          <div className='bg-white shadow overflow-hidden sm:rounded-lg'>
            <div className='px-4 py-5 sm:px-6'>
              <h3 className='text-lg leading-6 font-medium text-gray-900'>
                Patrol History ({filteredHistory.length} records)
              </h3>
            </div>
            <div className='border-t border-gray-200'>
              <div className='overflow-x-auto'>
                <table className='min-w-full divide-y divide-gray-200'>
                  <thead className='bg-gray-50'>
                    <tr>
                      <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                        Patrol Details
                      </th>
                      <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                        User
                      </th>
                      <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                        Detection Results
                      </th>
                      <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                        Date & Time
                      </th>
                    </tr>
                  </thead>
                  <tbody className='bg-white divide-y divide-gray-200'>
                    {filteredHistory.map((patrol) => (
                      <tr key={patrol.PatrolID} className='hover:bg-gray-50'>
                        <td className='px-6 py-4'>
                          <div className='flex items-start space-x-3'>
                            <MapPin className='h-5 w-5 text-gray-400 mt-0.5' />
                            <div>
                              <div className='text-sm font-medium text-gray-900'>{patrol.Location}</div>
                              {patrol.Description && (
                                <div className='text-sm text-gray-500 mt-1'>{patrol.Description}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className='px-6 py-4'>
                          <div className='flex items-center space-x-2'>
                            <User className='h-4 w-4 text-gray-400' />
                            <span className='text-sm text-gray-900'>{patrol.UserName}</span>
                          </div>
                        </td>
                        <td className='px-6 py-4'>{renderDetectionResults(patrol.DetectionResults)}</td>
                        <td className='px-6 py-4'>
                          <div className='flex items-center space-x-2'>
                            <Calendar className='h-4 w-4 text-gray-400' />
                            <span className='text-sm text-gray-900'>{apiService.formatDateTime(patrol.CreatedAt)}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PatrolDashboard
