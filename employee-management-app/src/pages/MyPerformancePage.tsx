import { useEffect, useState } from 'react'
import api from '../api'

type Performance = {
  evaluation_month: string
  score: number
  comments: string
  created_at: string
  evaluator_name: string
}

export default function MyPerformancePage() {
  const [records, setRecords] = useState<Performance[]>([])

  useEffect(() => {
    api.get('/performance/me')
      .then(res => setRecords(res.data))
      .catch(err => {
        console.error(err)
      })
  }, [])

  const formatMonth = (iso: string) => {
    const date = new Date(iso)
    return date.toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short'
    }) // e.g. Jul 2025
  }

  const formatDate = (iso: string) => {
    const d = new Date(iso)
    const day = d.toLocaleDateString('en-GB', { weekday: 'short' })
    const full = d.toLocaleDateString('en-GB')
    return `${day}, ${full}`
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">📊 My Performance</h1>

      <div className="bg-white shadow rounded-xl p-4 overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 border-b text-left">
            <tr>
              <th className="py-2 px-4">Month</th>
              <th className="py-2 px-4">Score</th>
              <th className="py-2 px-4">Comments</th>
              <th className="py-2 px-4">Evaluator</th>
              <th className="py-2 px-4">Created At</th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-gray-500 py-4">
                  No performance evaluations available.
                </td>
              </tr>
            )}

            {records.map((row, idx) => (
              <tr key={idx} className="border-b hover:bg-gray-50">
                <td className="py-2 px-4">{formatMonth(row.evaluation_month)}</td>
                <td className="py-2 px-4 font-semibold">{row.score}</td>
                <td className="py-2 px-4">{row.comments}</td>
                <td className="py-2 px-4">{row.evaluator_name}</td>
                <td className="py-2 px-4 text-gray-600">{formatDate(row.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
