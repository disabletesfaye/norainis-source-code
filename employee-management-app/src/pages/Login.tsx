import { useState, useRef } from 'react'
import Webcam from 'react-webcam'
import api from '../api'
import { useNavigate } from 'react-router-dom'
import bgImage from '../assets/bg.jpg'

export default function Login() {
  const navigate = useNavigate()
  const webcamRef = useRef<Webcam>(null)

  const [loginMethod, setLoginMethod] = useState<'password' | 'face'>('face')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [imageData, setImageData] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [showFallback, setShowFallback] = useState(false)

  const captureFromWebcam = () => {
    const image = webcamRef.current?.getScreenshot()
    if (image) setImageData(image)
  }

  const loginWithPassword = async () => {
    try {
      setSubmitting(true)
      const res = await api.post('/login', { email, password })
      if (res.data?.token) {
        localStorage.setItem('token', res.data.token)
        alert('Login successful!')
        navigate('/')
      } else {
        setError(res.data?.error || 'Invalid email or password')
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Email login failed')
    } finally {
      setSubmitting(false)
    }
  }

  const loginWithFace = async () => {
    if (!email) return setError('Please enter your email')
    if (!imageData) return setError('Please provide a face image')

    try {
      setSubmitting(true)
      const res = await api.post('/facial-login', { email, image: imageData })
      if (res.data?.token) {
        localStorage.setItem('token', res.data.token)
        alert('Login successful!')
        navigate('/')
      } else {
        setError(res.data?.error || 'Face not recognized')
        setShowFallback(true)
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Facial login failed')
      setShowFallback(true)
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    loginMethod === 'face' ? loginWithFace() : loginWithPassword()
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-soft"
    style={{
        backgroundImage: `url(${bgImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}>
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 space-y-6">
        <h2 className="text-2xl font-bold text-highlight text-center">Login to Norainis AEMS</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email"
            className="input w-full"
            required
          />

          {loginMethod === 'face' ? (
            <>
              <div className="flex flex-col items-center mt-4">
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  screenshotFormat="image/jpeg"
                  className="w-full max-w-xs aspect-video border rounded mb-2"
                />
                <button
                  type="button"
                  onClick={captureFromWebcam}
                  className="btn-primary mt-1"
                >
                  Capture
                </button>
              </div>

              {imageData && (
                <div className="text-center mt-4">
                  <p className="text-sm text-muted mb-2">Preview:</p>
                  <img
                    src={imageData}
                    alt="Preview"
                    className="w-32 h-32 object-cover rounded-full border mx-auto"
                  />
                </div>
              )}
            </>
          ) : (
            <>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Password"
                className="input w-full"
                required
              />
              <div className="text-center">
                <button
                  type="button"
                  className="text-sm text-blue-600 underline"
                  onClick={() => {
                    setLoginMethod('face')
                    setImageData(null)
                    setError('')
                    setShowFallback(false)
                  }}
                >
                  Back to Face Recognition
                </button>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-highlight w-full text-sm"
          >
            {submitting ? 'Logging in...' : 'Login'}
          </button>

          {/* Fallback link when face login fails */}
          {showFallback && loginMethod === 'face' && (
            <div className="text-center mt-2">
              <p className="text-sm text-muted">
                Having trouble?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('password')
                    setImageData(null)
                    setError('')
                    setShowFallback(false)
                  }}
                  className="text-blue-600 underline"
                >
                  Use Email & Password Instead
                </button>
              </p>
            </div>
          )}

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        </form>
      </div>
    </div>
  )
}
