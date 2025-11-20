import { useEffect, useState } from 'react'
import api from '../api'
import { toast } from 'react-hot-toast'

interface Location {
    id: number
    name: string
    latitude: number
    longitude: number
    radius_m: number
}

interface Attendance {
    clock_in: string
    clock_out: string | null
    location_id: number
}

export default function ClockInPage() {
    const [locations, setLocations] = useState<Location[]>([])
    const [attendance, setAttendance] = useState<Attendance | null>(null)
    const [currentCoords, setCurrentCoords] = useState<{ lat: number; lng: number } | null>(null)
    const [nearest, setNearest] = useState<Location | null>(null)

    // Fetch today's attendance
    const fetchAttendance = async () => {
        try {
            const res = await api.get('/attendance/today')
            setAttendance(res.data)
        } catch {
            setAttendance(null)
        }
    }

    // Fetch locations
    const fetchLocations = async () => {
        const res = await api.get('/locations')
        setLocations(res.data)
    }

    // Get GPS coordinates
    const getCurrentLocation = () => {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude
                const lng = pos.coords.longitude
                setCurrentCoords({ lat, lng })

                // Find closest location
                const match = locations.find((loc) => {
                    const dist = getDistanceFromLatLonInMeters(lat, lng, loc.latitude, loc.longitude)
                    return dist <= loc.radius_m
                })

                setNearest(match || null)
            },
            () => toast.error('Failed to get location'),
            { enableHighAccuracy: true }
        )
    }

    // Clock in or out
    const handleClock = async (type: 'in' | 'out') => {
        try {
            if (!currentCoords) {
                toast.error('Location not ready')
                return
            }

            if (type === 'in') {
                await api.post('/attendance/clock-in', {
                    latitude: currentCoords.lat,
                    longitude: currentCoords.lng,
                })
                toast.success('Clocked in')
            } else {
                await api.post('/attendance/clock-out')
                toast.success('Clocked out')
            }

            fetchAttendance()
        } catch (err: any) {
            toast.error(err.response?.data?.error || 'Clock action failed')
        }
    }

    useEffect(() => {
        fetchLocations()
        fetchAttendance()
    }, [])

    useEffect(() => {
        if (locations.length > 0) {
            getCurrentLocation()
        }
    }, [locations])

    return (
        <div className="p-6 max-w-xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Clock In / Out</h1>

            <div className="bg-white rounded-xl shadow p-4 space-y-4">
                <div>
                    <p className="text-gray-600 text-sm">📍 Current Location:</p>
                    {currentCoords ? (
                        <p className="font-mono text-sm">
                            {currentCoords.lat.toFixed(6)}, {currentCoords.lng.toFixed(6)}
                        </p>
                    ) : (
                        <p className="text-sm text-gray-400">Detecting...</p>
                    )}
                </div>

                <div>
                    <p className="text-gray-600 text-sm">✅ Nearest Allowed Location:</p>
                    {nearest ? (
                        <p className="font-semibold">{nearest.name} ({nearest.radius_m}m radius)</p>
                    ) : (
                        <p className="text-sm text-red-500">Not within any allowed area</p>
                    )}
                </div>

                <div className="text-sm text-gray-600 space-y-1">
                    <div>🕘 Clock In: {attendance?.clock_in ? new Date(attendance.clock_in).toLocaleTimeString() : '-'}</div>
                    <div>🕔 Clock Out: {attendance?.clock_out ? new Date(attendance.clock_out).toLocaleTimeString() : '-'}</div>
                </div>

                <div className="flex gap-4 pt-2">
                    {!attendance?.clock_in && nearest && (
                        <button onClick={() => handleClock('in')} className="btn btn-primary">
                            ✅ Clock In
                        </button>
                    )}

                    {attendance?.clock_in && !attendance?.clock_out && (
                        <button onClick={() => handleClock('out')} className="btn btn-primary">
                            ⏱️ Clock Out
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}

// Distance check (same as backend)
function getDistanceFromLatLonInMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371e3
    const toRad = (x: number) => (x * Math.PI) / 180
    const dLat = toRad(lat2 - lat1)
    const dLon = toRad(lon2 - lon1)
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}
