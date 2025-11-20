import { useEffect, useState } from 'react'
import api from '../api'

interface LeaveRecord {
  id: number
  leave_type: string
  start_date: string
  end_date: string
  reason: string
  status: string
  created_at: string
}

export default function LeaveHistoryPage() {
  const [history, setHistory] = useState<LeaveRecord[]>([])

  useEffect(() => {
    api.get('/leaves/my')
      .then(res => setHistory(res.data))
      .catch(err => console.error(err))
  }, [])

  const formatDate = (iso: string) => {
    const date = new Date(iso)
    const day = date.toLocaleDateString('en-GB', { weekday: 'short' }) // e.g. Mon
    const fullDate = date.toLocaleDateString('en-GB') // e.g. 12/07/2025
    return `${day}, ${fullDate}`
  }

  const formatTime = (iso: string | null) => {
    if (!iso) return '—'
    const date = new Date(iso)
    return date.toLocaleTimeString()
  }

  const countDays = (start: string, end: string) => {
    const s = new Date(start)
    const e = new Date(end)
    const diff = Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24))
    return diff + 1
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">🕒 My Leave History</h1>

      <div className="bg-white shadow rounded-xl overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead className="bg-gray-100 text-left text-sm font-semibold text-gray-700">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Start Date</th>
              <th className="px-4 py-3">End Date</th>
              <th className="px-4 py-3">Days</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3">Applied On</th>
            </tr>

          </thead>
          <tbody className="text-sm text-gray-800">
            {history.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-gray-400">
                  No leave applications found.
                </td>
              </tr>
            )}

            {history.map((record, idx) => (
              <tr key={record.id} className="border-t">
                <td className="px-4 py-2">{idx + 1}</td>
                <td className="px-4 py-2">{record.leave_type}</td>
                <td className="px-4 py-2">{formatDate(record.start_date)}</td>
                <td className="px-4 py-2">{formatDate(record.end_date)}</td>
                <td className="px-4 py-2 text-center">{countDays(record.start_date, record.end_date)}</td>
                <td className="px-4 py-2">
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-xs font-medium
                    ${record.status === 'approved'
                        ? 'bg-green-100 text-green-700'
                        : record.status === 'rejected'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-yellow-100 text-yellow-700'}
                  `}
                  >
                    {record.status}
                  </span>
                </td>
                <td className="px-4 py-2">{record.reason || '-'}</td>
                <td className="px-4 py-2">{formatDate(record.created_at)}<br /><span className="text-xs text-gray-500">{formatTime(record.created_at)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
