import { useEffect, useState } from 'react'
import api from '../api'
import { getRoleFromToken } from '../utils/auth'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts'

const COLORS = ['#8884d8', '#82ca9d', '#ffc658']

interface SummaryData {
  total_staff?: number
  pending_leaves?: number
  attendance_today?: number
  avg_score?: number
  my_attendance_this_month?: number
  my_approved_leaves?: number
  my_score?: number
  my_attendance_today?: number
}

interface TrendData {
  date: string
  count: number
}

interface LeaveData {
  type: string
  count: number
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<SummaryData>({})
  const [trend, setTrend] = useState<TrendData[]>([])
  const [leave, setLeave] = useState<LeaveData[]>([])
  const role = getRoleFromToken()

  const month = new Date().toISOString().slice(0, 7)

  useEffect(() => {
    api.get('/dashboard/summary').then(res => setSummary(res.data))
    api.get(`/dashboard/attendance-trend?month=${month}`).then(res => setTrend(res.data))
    api.get(`/dashboard/leave-breakdown?month=${month}`).then(res => setLeave(res.data))
  }, [])

  const formatDateLabel = (iso: string) => {
    const date = new Date(iso)
    return date.toLocaleDateString('en-GB')
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {Object.keys(summary).length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {role === 'staff' ? (
            <>
              <SummaryCard title="My Attendance This Month" value={summary.my_attendance_this_month} />
              <SummaryCard title="Approved Leaves" value={summary.my_approved_leaves} />
              <SummaryCard title="My Avg Score" value={summary.my_score ?? '—'} />
              <SummaryCard title="Today Present" value={summary.my_attendance_today} />
            </>
          ) : (
            <>
              <SummaryCard title="Total Staff" value={summary.total_staff} />
              <SummaryCard title="Pending Leaves" value={summary.pending_leaves} />
              <SummaryCard title="Today Present" value={summary.attendance_today} />
              <SummaryCard title="Avg Score (This Month)" value={summary.avg_score ?? '—'} />
            </>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded shadow">
          <h2 className="font-semibold mb-2">Attendance Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trend}>
              <XAxis dataKey="date" tickFormatter={formatDateLabel} />
              <YAxis allowDecimals={false} />
              <Tooltip labelFormatter={formatDateLabel} />
              <Line type="monotone" dataKey="count" stroke="#8884d8" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <h2 className="font-semibold mb-2">Leave Breakdown</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={leave}
                dataKey="count"
                nameKey="type"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {leave.map((entry, index) => (
                  <Cell key={`cell-${entry.type}-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

function SummaryCard({ title, value }: { title: string; value: number | string | undefined }) {
  return (
    <div className="bg-white shadow rounded p-4 text-center">
      <div className="text-sm text-gray-500">{title}</div>
      <div className="text-xl font-bold text-blue-600">{value ?? '—'}</div>
    </div>
  )
}
