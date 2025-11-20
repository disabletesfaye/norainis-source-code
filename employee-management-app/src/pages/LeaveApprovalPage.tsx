import { useEffect, useState } from 'react'
import api from '../api'
import { toast } from 'react-hot-toast'

interface LeaveRecord {
    id: number
    user_id: number
    name: string
    leave_type: string
    start_date: string
    end_date: string
    reason: string
    status: string
    created_at: string
}

export default function LeaveRequestsPage() {
    const [pendingCount, setPendingCount] = useState(0)
    const [requests, setRequests] = useState<LeaveRecord[]>([])

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = () => {
        api.get('/leaves/all')
            .then(res => {
                setRequests(res.data)
                setPendingCount(res.data.filter((r: LeaveRecord) => r.status === 'applied').length)
            })
            .catch(err => console.error(err))
    }

    const handleDecision = async (id: number, decision: 'approved' | 'rejected') => {
        try {
            await api.post(`/leaves/${id}/decision`, { decision })
            toast.success(`Leave ${decision}`)
            fetchData()
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to update status')
        }
    }

    const formatDate = (iso: string) => {
        const date = new Date(iso)
        const day = date.toLocaleDateString('en-GB', { weekday: 'short' }) // e.g. Mon
        const fullDate = date.toLocaleDateString('en-GB') // e.g. 12/07/2025
        return `${day}, ${fullDate}`
    }

    const countDays = (start: string, end: string) => {
        const s = new Date(start)
        const e = new Date(end)
        const diff = Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24))
        return diff + 1
    }

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-4">
            <h1 className="text-2xl font-bold">
                📋 All Leave Requests
                {pendingCount > 0 && (
                    <span className="ml-2 text-base text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded-full">
                        {pendingCount} to review
                    </span>
                )}
            </h1>


            <div className="bg-white shadow rounded-xl overflow-x-auto">
                <table className="min-w-full table-auto">
                    <thead className="bg-gray-100 text-left text-sm font-semibold text-gray-700">
                        <tr>
                            <th className="px-4 py-3">#</th>
                            <th className="px-4 py-3">Employee</th>
                            <th className="px-4 py-3">Type</th>
                            <th className="px-4 py-3">Start</th>
                            <th className="px-4 py-3">End</th>
                            <th className="px-4 py-3">Days</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Reason</th>
                            <th className="px-4 py-3">Applied On</th>
                            <th className="px-4 py-3">Action</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm text-gray-800">
                        {requests.length === 0 && (
                            <tr>
                                <td colSpan={10} className="px-4 py-6 text-center text-gray-400">
                                    No leave applications found.
                                </td>
                            </tr>
                        )}

                        {requests.map((leave, i) => {
                            const isPending = leave.status === 'applied'

                            return (
                                <tr key={leave.id} className="border-t">
                                    <td className="px-4 py-2">{i + 1}</td>
                                    <td className="px-4 py-2">{leave.name}</td>
                                    <td className="px-4 py-2">{leave.leave_type}</td>
                                    <td className="px-4 py-2">{formatDate(leave.start_date)}</td>
                                    <td className="px-4 py-2">{formatDate(leave.end_date)}</td>
                                    <td className="px-4 py-2 text-center">{countDays(leave.start_date, leave.end_date)}</td>
                                    <td className="px-4 py-2">
                                        <span
                                            className={`inline-block px-2 py-0.5 rounded text-xs font-medium
                      ${leave.status === 'approved'
                                                    ? 'bg-green-100 text-green-700'
                                                    : leave.status === 'rejected'
                                                        ? 'bg-red-100 text-red-700'
                                                        : 'bg-yellow-100 text-yellow-700'}`}
                                        >
                                            {leave.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-2">{leave.reason || '-'}</td>
                                    <td className="px-4 py-2">{formatDate(leave.created_at)}</td>
                                    <td className="px-4 py-2">
                                        {isPending ? (
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleDecision(leave.id, 'approved')}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-green-100 text-green-700 hover:bg-green-200 transition text-sm"
                                                >
                                                    ✅ Approve
                                                </button>
                                                <button
                                                    onClick={() => handleDecision(leave.id, 'rejected')}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-100 text-red-700 hover:bg-red-200 transition text-sm"
                                                >
                                                    ❌ Reject
                                                </button>
                                            </div>
                                        ) : (
                                            <span className="text-gray-400 text-sm">—</span>
                                        )}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
