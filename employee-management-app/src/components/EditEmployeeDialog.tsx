import { useEffect, useState } from 'react'
import FaceCapture from './FaceCapture'
import api from '../api'
import toast from 'react-hot-toast'

interface Props {
    user: { id: number; name: string; email?: string; role: string } | null
    onClose: () => void
}

export default function EditEmployeeDialog({ user, onClose }: Props) {
    const [name, setName] = useState(user?.name || '')
    const [email, setEmail] = useState(user?.email || '')
    const [role, setRole] = useState(user?.role || 'staff')
    const [password, setPassword] = useState('')
    const [totalLeaves, setTotalLeaves] = useState(0)
    const [faceImage, setFaceImage] = useState<string | null>(null)
    const [showCamera, setShowCamera] = useState(false)

    useEffect(() => {
        if (user?.id) {
            api.get(`/employees/${user.id}`).then((res) => {
                setTotalLeaves(res.data.total_leaves || 0)
                setEmail(res.data.email)
                setPassword(res.data.password)
                setFaceImage(res.data.face_image)
            })
        }
    }, [user?.id])

    const handleSave = async () => {
        try {
            const payload = {
                name,
                email,
                role,
                password: password || undefined,
                faceImage,
                total_leaves: totalLeaves,
            }

            if (user) {
                await api.put(`/employees/${user.id}`, payload)
                toast.success('Employee updated')
            } else {
                await api.post('/employees', payload)
                toast.success('Employee created')
            }

            onClose()
        } catch (err: any) {
            if (
                err &&
                typeof err === 'object' &&
                'response' in err &&
                err.response &&
                typeof err.response === 'object' &&
                'data' in err.response &&
                typeof err.response.data === 'object' &&
                'error' in err.response.data
            ) {
                toast.error(`Failed to save, message: ${(err.response as any).data.error}`)
            } else {
                toast.error('Failed to save. Unknown error')
            }
            console.error(err)
        }

    }

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        const reader = new FileReader()
        reader.onload = () => {
            setFaceImage(reader.result as string)
        }
        reader.readAsDataURL(file)
    }

    return (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-2xl shadow-xl space-y-6">
                <h2 className="text-2xl font-bold text-gray-800">
                    {user ? 'Edit Employee' : 'Add New Staff'}
                </h2>

                {/* Photo Section */}
                <div>
                    <label className="block mb-2 font-medium text-gray-700">Profile Photo</label>
                    <div className="flex items-center gap-4">
                        {faceImage ? (
                            <img
                                src={faceImage}
                                alt="Face Preview"
                                className="w-24 h-24 rounded-full border object-cover"
                            />
                        ) : (
                            <div className="w-24 h-24 rounded-full border flex items-center justify-center bg-gray-100 text-2xl text-gray-400">
                                👤
                            </div>
                        )}

                        <div className="flex flex-col gap-2">
                            <label className="text-sm text-gray-600">
                                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                                <span className="cursor-pointer underline">Upload Photo</span>
                            </label>
                            <button
                                onClick={() => setShowCamera((prev) => !prev)}
                                className="text-sm text-blue-600 hover:underline"
                            >
                                {showCamera ? 'Cancel Camera' : 'Capture from Webcam'}
                            </button>
                        </div>
                    </div>

                    {showCamera && (
                        <div className="mt-4">
                            <FaceCapture
                                onCapture={(img) => {
                                    setFaceImage(img)
                                    setShowCamera(false)
                                }}
                                onCancel={() => setShowCamera(false)}
                            />
                        </div>
                    )}
                </div>

                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block mb-1 font-medium text-gray-700">Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter full name"
                        />
                    </div>

                    <div>
                        <label className="block mb-1 font-medium text-gray-700">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter email"
                        />
                    </div>

                    <div>
                        <label className="block mb-1 font-medium text-gray-700">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter new password"
                        />
                    </div>

                    <div>
                        <label className="block mb-1 font-medium text-gray-700">Role</label>
                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="staff">Staff</option>
                            <option value="HR">HR</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>

                    {role === 'staff' && (
                        <div>
                            <label className="block mb-1 font-medium text-gray-700">Total Leaves</label>
                            <input
                                type="number"
                                value={totalLeaves}
                                onChange={(e) => setTotalLeaves(+e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="E.g., 12"
                            />
                        </div>
                    )}
                </div>

                {/* Footer Buttons */}
                <div className="flex justify-end gap-4 pt-4">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                    >
                        Save
                    </button>
                </div>
            </div>
        </div>
    )
}
