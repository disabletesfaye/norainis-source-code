import { useState } from 'react'
import api from '../api'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { format } from 'date-fns'

export default function AttendanceReportPage() {
    const getCurrentMonth = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
  };

  const [month, setMonth] = useState(getCurrentMonth);
    const [data, setData] = useState<any[]>([])

    const fetchReport = async () => {
        if (!month) return
        try {
            const res = await api.get(`/attendance/report?month=${month}`)
            const filtered = res.data.filter((d: any) => d.type === 'attendance' || d.status !== 'rejected')
            const sortedData = filtered.sort((a: any, b: any) => new Date(a.start).getTime() - new Date(b.start).getTime())
            setData(sortedData)
        } catch (err) {
            console.error(err)
        }
    }

    const downloadPDF = () => {
        const doc = new jsPDF()
        doc.setFontSize(16)
        doc.text(`Attendance Report - ${month}`, 14, 16)

        const rows = data.map((d, i) => {
            const dateRange = d.start === d.end
                ? format(new Date(d.start), 'dd/MM/yyyy')
                : `${format(new Date(d.start), 'dd/MM/yyyy')} - ${format(new Date(d.end), 'dd/MM/yyyy')}`

            if (d.type === 'attendance') {
                return [
                    i + 1,
                    d.name,
                    dateRange,
                    `In: ${format(new Date(d.start), 'HH:mm')}`,
                    `Out: ${d.end ? format(new Date(d.end), 'HH:mm') : '—'}`,
                    '—',
                    '—',
                ]
            } else {
                return [
                    i + 1,
                    d.name,
                    dateRange,
                    '—',
                    '—',
                    d.leave_type,
                    d.reason || '',
                ]
            }
        })

        autoTable(doc, {
            head: [['#', 'Name', 'Date(s)', 'Clock In', 'Clock Out', 'Leave Type', 'Reason']],
            body: rows,
            startY: 24,
        })

        doc.save(`attendance-${month}.pdf`)
    }

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold">📄 Attendance Report</h1>

            <div className="bg-white p-4 rounded-xl shadow space-y-4">
                <div className="flex gap-4 items-end">
                    <div>
                        <label className="block font-medium mb-1">Select Month</label>
                        <input
                            type="month"
                            value={month}
                            onChange={(e) => setMonth(e.target.value)}
                            className="input"
                        />
                    </div>
                    <button onClick={fetchReport} className="btn btn-primary">
                        Load Report
                    </button>
                    {data.length > 0 && (
                        <button onClick={downloadPDF} className="btn">
                            Download PDF
                        </button>
                    )}
                </div>

                {data.length > 0 && (
                    <div className="overflow-auto">
                        <table className="table-auto w-full text-sm mt-4">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="p-2">#</th>
                                    <th className="p-2 text-left">Name</th>
                                    <th className="p-2 text-left">Date(s)</th>
                                    <th className="p-2 text-left">Clock In</th>
                                    <th className="p-2 text-left">Clock Out</th>
                                    <th className="p-2 text-left">Leave Type</th>
                                    <th className="p-2 text-left">Reason</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.map((d, i) => {
                                    const dateRange = d.start === d.end
                                        ? format(new Date(d.start), 'dd/MM/yyyy')
                                        : `${format(new Date(d.start), 'dd/MM/yyyy')} → ${format(new Date(d.end), 'dd/MM/yyyy')}`

                                    return (
                                        <tr key={i} className="border-b">
                                            <td className="p-2 text-center">{i + 1}</td>
                                            <td className="p-2">{d.name}</td>
                                            <td className="p-2">{dateRange}</td>
                                            <td className="p-2">
                                                {d.type === 'attendance' ? `In: ${format(new Date(d.start), 'HH:mm')}` : '—'}
                                            </td>
                                            <td className="p-2">
                                                {d.type === 'attendance'
                                                    ? d.end ? `Out: ${format(new Date(d.end), 'HH:mm')}` : '—'
                                                    : '—'}
                                            </td>
                                            <td className="p-2">{d.leave_type || '—'}</td>
                                            <td className="p-2">{d.reason || '—'}</td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    )
}
