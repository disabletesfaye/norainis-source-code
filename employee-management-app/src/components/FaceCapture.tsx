import Webcam from 'react-webcam'
import { useRef } from 'react'

interface Props {
  onCapture: (image: string) => void
  onCancel: () => void
}

export default function FaceCapture({ onCapture, onCancel }: Props) {
  const webcamRef = useRef<Webcam>(null)

  const capture = () => {
    const imageSrc = webcamRef.current?.getScreenshot()
    if (imageSrc) onCapture(imageSrc)
  }

  return (
    <div className="space-y-4">
      <Webcam
        audio={false}
        ref={webcamRef}
        screenshotFormat="image/jpeg"
        className="rounded-lg border w-full max-w-md"
      />
      <div className="flex gap-4">
        <button onClick={capture} className="btn btn-primary">Capture</button>
        <button onClick={onCancel} className="btn">Cancel</button>
      </div>
    </div>
  )
}