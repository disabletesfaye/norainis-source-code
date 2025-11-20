import { useEffect, useState } from 'react'
import api from '../api'
import { toast } from 'react-hot-toast'

export default function LeaveApplicationPage() {
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [leaveType, setLeaveType] = useState('AL')
    const [reason, setReason] = useState('')
    const [warnings, setWarnings] = useState<string[]>([])
    const [leaveStats, setLeaveStats] = useState<{ total: number, used: number, remaining: number }>({
        total: 0, used: 0, remaining: 0
    })
    const [unrecommendedDates, setUnrecommendedDates] = useState<string[]>([])

    useEffect(() => {
        refreshData()
    }, [])

    const getWarnings = (start: string, end: string): string[] => {
        const warn: string[] = []
        if (!start || !end) return warn

        const s = new Date(start)
        const e = new Date(end)

        if (s > e) {
            warn.push('❌ Start date cannot be after end date')
            return warn
        }

        for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
            const dow = d.getDay()
            const dateStr = d.toISOString().split('T')[0]
            if (dow === 0 || dow === 6) {
                warn.push(`⚠️ ${dateStr} is a ${dow === 0 ? 'Sunday' : 'Saturday'}`)
            }

        }

        return warn
    }

    const refreshData = () => {
        setStartDate('')
        setEndDate('')
        setLeaveType('AL')
        setReason('')

        // Get user's total leave balance
        api.get('/leaves/balance').then(res => {
            setLeaveStats({
                total: res.data.total_leaves,
                used: res.data.applied_days,
                remaining: res.data.remaining_leaves
            })
        })

        // Get dates that are unrecommended
        api.get('/leaves/unrecommended-dates').then(res => {
            setUnrecommendedDates(res.data.map((d: string) => new Date(d).toISOString().split('T')[0]))
        })
    }

    const handleSubmit = async () => {
        if (!startDate || !endDate || !leaveType) {
            toast.error('Please fill in all required fields')
            return
        }

        try {
            await api.post('/leaves', {
                leave_type: leaveType,
                start_date: startDate,
                end_date: endDate,
                reason,
            })

            toast.success('Leave request submitted')
            refreshData()
        } catch (err: any) {
            console.error(err)
            toast.error(err.response?.data?.message || 'Failed to submit leave')
        }
    }

    return (
        <div className="p-6 max-w-xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold">📄 Apply for Leave</h1>

            <div className="bg-white shadow rounded-xl p-4 space-y-4">
                <div className="text-sm text-gray-600">
                    Total: <b>{leaveStats.total}</b> &nbsp;|&nbsp;
                    Used: <b>{leaveStats.used}</b> &nbsp;|&nbsp;
                    Remaining: <b>{leaveStats.remaining}</b>
                </div>

                <div className="grid gap-4">
                    <div>
                        <label className="block font-medium mb-1">Leave Type</label>
                        <select
                            className="input"
                            value={leaveType}
                            onChange={(e) => setLeaveType(e.target.value)}
                        >
                            <option value="AL">Annual Leave (AL)</option>
                            <option value="EL">Emergency Leave (EL)</option>
                            <option value="MC">Medical Leave (MC)</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block font-medium mb-1">Start Date</label>
                            <input
                                type="date"
                                className={`input ${unrecommendedDates.includes(startDate) ? 'bg-yellow-100' : ''}`}
                                value={startDate}
                                onChange={(e) => {
                                    setStartDate(e.target.value)
                                    setWarnings(getWarnings(e.target.value, endDate))
                                }}
                            />
                            {unrecommendedDates.includes(startDate) && (
                                <p className="text-xs text-yellow-600">⚠️ Unrecommended date</p>
                            )}
                        </div>
                        <div>
                            <label className="block font-medium mb-1">End Date</label>
                            <input
                                type="date"
                                className={`input ${unrecommendedDates.includes(endDate) ? 'bg-yellow-100' : ''}`}
                                value={endDate}
                                onChange={(e) => {
                                    setEndDate(e.target.value)
                                    setWarnings(getWarnings(startDate, e.target.value))
                                }}
                            />
                            {unrecommendedDates.includes(endDate) && (
                                <p className="text-xs text-yellow-600">⚠️ Unrecommended date</p>
                            )}
                            {warnings.length > 0 && (
                                <div className="bg-yellow-50 text-yellow-800 text-sm border border-yellow-300 rounded p-3 mt-2 space-y-1">
                                    {warnings.map((w, i) => (
                                        <div key={i}>{w}</div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="block font-medium mb-1">Reason (optional)</label>
                        <textarea
                            className="input"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            rows={3}
                        />
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <button onClick={handleSubmit} className="btn btn-primary">
                        Submit
                    </button>
                </div>
            </div>
        </div>
    )
}