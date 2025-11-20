// back-end/utils/faceUtils.js
const faceapi = require('face-api.js')
const canvas = require('canvas')
const path = require('path')
const { Canvas, Image, ImageData } = canvas

faceapi.env.monkeyPatch({ Canvas, Image, ImageData })

let modelLoaded = false

async function loadFaceApiModels() {
  if (modelLoaded) return
  const modelPath = path.join(__dirname, 'models')

  try {
    // ✅ LEBIH LAJU: tiny face detector
    await faceapi.nets.tinyFaceDetector.loadFromDisk(modelPath)
  } catch (e) {
    console.warn('[faceUtils] tinyFaceDetector weights not found, falling back to ssdMobilenetv1')
    await faceapi.nets.ssdMobilenetv1.loadFromDisk(modelPath)
  }

  // Kekalkan untuk landmarks + descriptor (recognition)
  await faceapi.nets.faceLandmark68Net.loadFromDisk(modelPath)
  await faceapi.nets.faceRecognitionNet.loadFromDisk(modelPath)

  modelLoaded = true
}

// Helper: resize canvas (max width = 320) untuk laju
function drawResizedToCanvas(img, maxW = 320) {
  const scale = Math.min(1, maxW / img.width)
  const w = Math.round(img.width * scale)
  const h = Math.round(img.height * scale)
  const c = canvas.createCanvas(w, h)
  const ctx = c.getContext('2d')
  ctx.drawImage(img, 0, 0, w, h)
  return c
}

async function getFaceEmbedding(base64Image) {
  await loadFaceApiModels()
  // Decode base64 → Buffer → Image
  const buffer = Buffer.from(base64Image.split(',')[1], 'base64')
  const img = new Image()
  img.src = buffer

  // 🏎️ Resize kecil dulu untuk speed
  const canvasEl = drawResizedToCanvas(img, 320)

  // Guna TinyFaceDetector kalau ada, else SSD fallback
  const useTiny = !!faceapi.nets.tinyFaceDetector.params
  const options = useTiny
    ? new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 })
    : new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 })

  const detection = await faceapi
    .detectSingleFace(canvasEl, options)
    .withFaceLandmarks()
    .withFaceDescriptor()

  if (!detection) return null
  return detection.descriptor // 128-dim embedding
}

function computeEuclidean(a, b) {
  if (a.length !== b.length) return Infinity
  return Math.sqrt(a.reduce((sum, val, i) => sum + (val - b[i]) ** 2, 0))
}

module.exports = {
  getFaceEmbedding,
  computeEuclidean,
}
