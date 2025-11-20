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

export default function ManageLocationsPage() {
    const [locations, setLocations] = useState<Location[]>([])
    const [form, setForm] = useState<Partial<Location>>({})
    const [editingId, setEditingId] = useState<number | null>(null)

    const fetchLocations = async () => {
        const res = await api.get('/locations')
        setLocations(res.data)
    }

    useEffect(() => {
        fetchLocations()
    }, [])

    const handleSubmit = async () => {
        try {
            if (!form.name || !form.latitude || !form.longitude || !form.radius_m) {
                toast.error('All fields are required')
                return
            }

            if (editingId) {
                await api.put(`/locations/${editingId}`, form)
                toast.success('Location updated')
            } else {
                await api.post('/locations', form)
                toast.success('Location added')
            }

            setForm({})
            setEditingId(null)
            fetchLocations()
        } catch (err: any) {
            toast.error(`Error: ${err.response?.data?.error || 'Unknown'}`)
        }
    }

    const handleEdit = (loc: Location) => {
        setForm(loc)
        setEditingId(loc.id)
    }

    const handleDelete = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this location?')) return
        try {
            await api.delete(`/locations/${id}`)
            toast.success('Location deleted')
            fetchLocations()
        } catch (err: any) {
            toast.error(`Delete failed: ${err.response?.data?.error || 'Unknown'}`)
        }
    }

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Manage Clock-In Locations</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-4 rounded-xl shadow">
                <div className="col-span-2 flex justify-end">
                    <button
                        onClick={() => {
                            if (!navigator.geolocation) {
                                toast.error('Geolocation not supported')
                                return
                            }

                            navigator.geolocation.getCurrentPosition(
                                (pos) => {
                                    setForm((prev) => ({
                                        ...prev,
                                        latitude: pos.coords.latitude,
                                        longitude: pos.coords.longitude,
                                    }))
                                    toast.success('Current location filled')
                                },
                                (_) => {
                                    toast.error('Failed to get current location')
                                }
                            )
                        }}
                        className="text-blue-600 text-sm mb-2 hover:underline"
                    >
                        📍 Use Current Location
                    </button>
                </div>

                <div>
                    <label className="block font-medium mb-1">Location Name</label>
                    <input
                        className="input"
                        value={form.name || ''}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                </div>
                <div>
                    <label className="block font-medium mb-1">Latitude</label>
                    <input
                        className="input"
                        type="number"
                        value={form.latitude ?? ''}
                        onChange={(e) =>
                            setForm({ ...form, latitude: parseFloat(e.target.value) })
                        }
                    />
                </div>
                <div>
                    <label className="block font-medium mb-1">Longitude</label>
                    <input
                        className="input"
                        type="number"
                        value={form.longitude ?? ''}
                        onChange={(e) =>
                            setForm({ ...form, longitude: parseFloat(e.target.value) })
                        }
                    />
                </div>
                <div>
                    <label className="block font-medium mb-1">Radius (meters)</label>
                    <input
                        className="input"
                        type="number"
                        value={form.radius_m ?? ''}
                        onChange={(e) =>
                            setForm({ ...form, radius_m: parseInt(e.target.value) })
                        }
                    />
                </div>

                <div className="col-span-2 flex justify-end gap-2 pt-2">
                    {editingId && (
                        <button
                            className="px-4 py-2 rounded-lg border border-gray-300"
                            onClick={() => {
                                setForm({})
                                setEditingId(null)
                            }}
                        >
                            Cancel
                        </button>
                    )}
                    <button className="btn btn-primary" onClick={handleSubmit}>
                        {editingId ? 'Update' : 'Add Location'}
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow p-4">
                <h2 className="text-xl font-semibold mb-4">Existing Locations</h2>
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b text-sm text-gray-500">
                            <th className="py-2">#</th>
                            <th>Name</th>
                            <th>Lat</th>
                            <th>Lng</th>
                            <th>Radius</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {locations.map((loc, idx) => (
                            <tr key={loc.id} className="border-b text-sm">
                                <td className="py-1">{idx + 1}</td>
                                <td>{loc.name}</td>
                                <td>{loc.latitude}</td>
                                <td>{loc.longitude}</td>
                                <td>{loc.radius_m}m</td>
                                <td className="space-x-2">
                                    <button onClick={() => handleEdit(loc)} className="text-blue-600 hover:underline">
                                        Edit
                                    </button>
                                    <button onClick={() => handleDelete(loc.id)} className="text-red-600 hover:underline">
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {locations.length === 0 && (
                            <tr>
                                <td colSpan={6} className="text-center text-gray-400 py-4">
                                    No locations added yet.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}