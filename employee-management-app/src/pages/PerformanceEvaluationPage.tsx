import { useEffect, useState } from 'react'
import api from '../api'
import { toast } from 'react-hot-toast'

interface User {
  id: number
  name: string
}

interface AttendanceStats {
  working_days: number
  clocked_in: number
  late_days: number
}

interface Evaluation {
  id: number
  evaluation_month: string
  score: number
  comments: string
  evaluator_name: string
}

export default function PerformanceEvaluationPage() {
  const getCurrentMonth = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
  };

  const [month, setMonth] = useState(getCurrentMonth);
  const [users, setUsers] = useState<User[]>([])
  const [selectedUser, setSelectedUser] = useState<number | null>(null)
  const [attendance, setAttendance] = useState<AttendanceStats | null>(null)
  const [score, setScore] = useState<number>(5)
  const [comments, setComments] = useState('')
  const [evaluations, setEvaluations] = useState<Evaluation[]>([])

  useEffect(() => {
    api.get('/employees?limit=1000').then(res => {
      setUsers(res.data.employees || [])
    })
  }, [])

  useEffect(() => {
    if (selectedUser && month) {
      api.get(`/attendance/stats/${selectedUser}?month=${month}`).then(res => setAttendance(res.data))
      api.get(`/performance/${selectedUser}`).then(res => {setEvaluations(res.data);console.info(res.data)})
    }
  }, [selectedUser, month])

  const handleSave = async () => {
    if (!selectedUser || !month) {
      toast.error('Please select user and month')
      return
    }

    try {
      await api.post('/performance', {
        user_id: selectedUser,
        evaluation_month: `${month}-01`,
        score,
        comments
      })
      toast.success('Evaluation saved')
    } catch (err: any) {
      console.error(err)
      toast.error(err.response?.data?.message || 'Error saving evaluation')
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">📊 Performance Evaluation</h1>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block font-medium mb-1">Select Employee</label>
          <select
            value={selectedUser || ''}
            onChange={(e) => setSelectedUser(+e.target.value)}
            className="input"
          >
            <option value="">-- Choose Employee --</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>{user.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-medium mb-1">Select Month</label>
          <input
            type="month"
            className="input"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        </div>
      </div>

      {attendance && (
        <div className="bg-gray-50 p-4 rounded-lg border space-y-2 text-sm">
          <h3 className="font-semibold">🗓️ Attendance Summary</h3>
          <p>Total Working Days: <b>{attendance.working_days}</b></p>
          <p>Clocked In Days: <b>{attendance.clocked_in}</b></p>
          <p>Late Days: <b>{attendance.late_days}</b></p>
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block font-medium mb-1">Performance Score (1-10)</label>
          <input
            type="number"
            min={1}
            max={10}
            className="input"
            value={score}
            onChange={(e) => setScore(+e.target.value)}
          />
        </div>

        <div>
          <label className="block font-medium mb-1">Comments</label>
          <textarea
            className="input"
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            rows={3}
          />
        </div>

        <div className="flex justify-end">
          <button onClick={handleSave} className="btn btn-primary">Save Evaluation</button>
        </div>
      </div>

      {evaluations.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-2">📁 Past Evaluations</h3>
          <table className="w-full table-auto text-sm bg-white rounded-xl overflow-hidden">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="px-4 py-2">Month</th>
                <th className="px-4 py-2">Score</th>
                <th className="px-4 py-2">Evaluator</th>
                <th className="px-4 py-2">Comments</th>
              </tr>
            </thead>
            <tbody>
              {evaluations.map(e => (
                <tr key={e.id} className="border-t">
                  <td className="px-4 py-2">{new Date(e.evaluation_month).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</td>
                  <td className="px-4 py-2">{e.score}</td>
                  <td className="px-4 py-2">{e.evaluator_name}</td>
                  <td className="px-4 py-2">{e.comments}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
