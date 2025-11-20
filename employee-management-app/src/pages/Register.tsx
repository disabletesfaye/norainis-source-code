import { useState, useRef } from 'react';
import Webcam from 'react-webcam';
import api from '../api';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const navigate = useNavigate();
  const webcamRef = useRef<Webcam>(null);

  const [useWebcam, setUseWebcam] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [imageData, setImageData] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Capture image from webcam
  const captureFromWebcam = () => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) setImageData(imageSrc);
  };

  // Convert uploaded file to Base64
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setImageData(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageData) {
      setError('Please provide a face image.');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/register', {
        name,
        email,
        password,
        image: imageData,
      });
      alert('Registered successfully!');
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (<div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
    <div className="w-full max-w-md bg-white shadow-md rounded-lg p-6">
      <h2 className="text-2xl font-semibold text-center text-gray-800 mb-6">Register</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={e => setName(e.target.value)}
          required
          className="w-full border border-gray-300 px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          className="w-full border border-gray-300 px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          className="w-full border border-gray-300 px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <div className="flex justify-center gap-4">
          <button
            type="button"
            onClick={() => setUseWebcam(true)}
            className={`px-4 py-2 rounded border transition-colors duration-200 ${useWebcam ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'
              }`}
          >
            Use Webcam
          </button>
          <button
            type="button"
            onClick={() => setUseWebcam(false)}
            className={`px-4 py-2 rounded border transition-colors duration-200 ${!useWebcam ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'
              }`}
          >
            Upload Image
          </button>
        </div>

        {useWebcam ? (
          <div className="flex flex-col items-center">
            <Webcam
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              audio={false}
              className="w-full max-w-xs aspect-video border rounded mb-2"
            />
            <button
              type="button"
              onClick={captureFromWebcam}
              className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-900"
            >
              Capture
            </button>
          </div>
        ) : (
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="w-full border border-gray-300 px-4 py-2 rounded"
          />
        )}

        {imageData && (
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600 mb-2">Preview:</p>
            <img
              src={imageData}
              alt="Preview"
              className="w-32 h-32 object-cover rounded border mx-auto"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded transition-colors duration-200"
        >
          {submitting ? 'Registering...' : 'Register'}
        </button>

        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
      </form>
    </div>
  </div>
  );
}
