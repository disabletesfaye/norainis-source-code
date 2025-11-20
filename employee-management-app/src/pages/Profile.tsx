import { useEffect, useState } from 'react'
import api from '../api'
import FaceCapture from '../components/FaceCapture'
import toast from 'react-hot-toast'

interface UserProfile {
  name: string
  email: string
  role: string
}

export default function ProfilePage() {
  // State
  const [user, setUser] = useState<UserProfile>({
    name: '',
    email: '',
    role: '',
  })

  const [editing, setEditing] = useState(false)
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showFaceCapture, setShowFaceCapture] = useState(false)
  const [faceImage, setFaceImage] = useState<string | null>(null)

  // Check auth + Fetch profile
  useEffect(() => {
    refreshUserInfo()
  }, [])

  const refreshUserInfo = async () => {
    api
      .get('/users/profile')
      .then((res) => { setUser(res.data); setFaceImage(res.data.faceImage) })
      .catch(() => toast.error('Failed to load profile'))
  }

  // Save changes
  const handleSave = async () => {
    if (showPasswordForm && newPassword !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    try {
      await api.put('/users/profile', {
        name: user.name,
        ...(showPasswordForm && { password: newPassword }),
        ...(faceImage && { faceImage }), // base64
      })

      toast.success('Profile updated')
      setEditing(false)
      setShowPasswordForm(false)
      refreshUserInfo()
    } catch (err) {
      toast.error('Failed to update profile')
    }
  }

  // Handle webcam capture
  const handleFaceCapture = (img: string) => {
    setFaceImage(img)
    setShowFaceCapture(false)
    toast.success('Face captured')
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="page-title">Profile</h1>

      <div className="bg-white rounded-2xl shadow p-6 space-y-6">
        {/* Face */}
        <div>
          <label className="block font-semibold text-gray-600 mb-1">Face Photo</label>
          <div className="flex items-center gap-4">
            {faceImage ? (
              <img
                src={faceImage}
                alt="Captured Face"
                className="w-24 h-24 object-cover rounded-full border"
              />
            ) : (
              <div className="w-24 h-24 rounded-full border bg-gray-100 flex items-center justify-center text-3xl text-gray-500">
                👤
              </div>
            )}
            {editing ? (<button
              onClick={() => setShowFaceCapture(true)}
              className="btn-outline-highlight"
            >
              Capture New Face
            </button>)
              : (<div></div>)
            }
          </div>
        </div>

        {/* Webcam modal */}
        {showFaceCapture && (
          <div className="mt-4">
            <FaceCapture
              onCapture={handleFaceCapture}
              onCancel={() => setShowFaceCapture(false)}
            />
          </div>
        )}

        {/* Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-1 text-gray-600">Name</label>
            <input
              type="text"
              value={user.name}
              disabled={!editing}
              onChange={(e) => setUser({ ...user, name: e.target.value })}
              className={`input w-full ${editing ? '' : 'bg-gray-100 cursor-not-allowed'}`}
            />
          </div>
          <div>
            <label className="block font-semibold mb-1 text-gray-600">Email</label>
            <input
              type="email"
              value={user.email}
              disabled
              className="input w-full bg-gray-100 text-gray-500 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1 text-gray-600">Role</label>
            <input
              type="text"
              value={user.role}
              disabled
              className="input w-full bg-gray-100 text-gray-500 cursor-not-allowed"
            />
          </div>
        </div>

        {/* Password Change */}
        <div>
          {editing ? (<button
            className="text-sm text-highlight underline"
            onClick={() => setShowPasswordForm((prev) => !prev)}
          >
            {showPasswordForm ? 'Cancel Change Password' : 'Change Password'}
          </button>)
            : (<div></div>)
          }

          {showPasswordForm && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block font-semibold text-gray-600 mb-1">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block font-semibold text-gray-600 mb-1">Confirm Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input w-full"
                />
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-4 mt-6">
          {editing ? (
            <>
              <button onClick={handleSave} className="btn-primary">
                Save Changes
              </button>
              <button
                onClick={() => {
                  setEditing(false)
                  setShowPasswordForm(false)
                  refreshUserInfo()
                }}
                className="btn-outline-primary"
              >
                Cancel
              </button>
            </>
          ) : (
            <button onClick={() => setEditing(true)} className="btn-highlight">
              Edit Profile
            </button>
          )}
        </div>
      </div>
    </div>
  )
}