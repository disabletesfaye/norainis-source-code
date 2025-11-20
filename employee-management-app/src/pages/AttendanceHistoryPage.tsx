import { useEffect, useState } from 'react'
import api from '../api'
import { getRoleFromToken } from '../utils/auth'

interface Record {
    id: number
    clock_in: string
    clock_out: string | null
    location_name: string
    name: string | null
}

export default function AttendanceHistoryPage() {
    const role = getRoleFromToken()
    const [records, setRecords] = useState<Record[]>([])

    useEffect(() => {
        api.get(`/attendance/${role === "staff" ? "history" : "allHistory"}`)
            .then(res => setRecords(res.data))
            .catch(() => setRecords([]))
    }, [])

    const formatDate = (iso: string) => {
        const date = new Date(iso)
        const day = date.toLocaleDateString('en-GB', { weekday: 'short' }) // e.g. Mon, Tue
        const fullDate = date.toLocaleDateString('en-GB') // e.g. 12/07/2025
        return `${day}, ${fullDate}`
    }

    const formatTime = (iso: string | null) => {
        if (!iso) return '—'
        const date = new Date(iso)
        return date.toLocaleTimeString()
    }



    return (
        <div className="p-6 max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">🗓 Attendance History</h1>

            <div className="bg-white rounded-xl shadow overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-gray-100 text-gray-600">
                        <tr>
                            <th className="p-3 text-left">#</th>
                            <th className="p-3 text-left">Date</th>
                            {(role !== "staff" && (<th className="p-3 text-left">Name</th>))}
                            <th className="p-3 text-left">Clock In</th>
                            <th className="p-3 text-left">Clock Out</th>
                            <th className="p-3 text-left">Location</th>
                        </tr>
                    </thead>
                    <tbody>
                        {records.map((rec, i) => (
                            <tr key={rec.id} className="border-b">
                                <td className="p-3">{i + 1}</td>
                                {(role !== "staff" && (<td className="p-3">{rec.name}</td>))}
                                <td className="p-3">{formatDate(rec.clock_in)}</td>
                                <td className="p-3">{formatTime(rec.clock_in)}</td>
                                <td className="p-3">{formatTime(rec.clock_out)}</td>
                                <td className="p-3">{rec.location_name || 'N/A'}</td>
                            </tr>
                        ))}
                        {records.length === 0 && (
                            <tr>
                                <td colSpan={role !== "staff" ? 6 : 5} className="text-center text-gray-400 p-6">No attendance history.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
