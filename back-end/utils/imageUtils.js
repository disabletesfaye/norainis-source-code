const sharp = require('sharp')
const { getFaceEmbedding } = require('./faceUtils')

/**
 * Process base64 image: resize, convert to buffer, and get face embedding.
 * @param {string} base64Image - data:image/... base64 string
 * @returns {Promise<{ embedding: number[], face_image: Buffer }>}
 */
async function processFaceImage(base64Image) {
    if (!base64Image) throw new Error('No image provided')

    // Strip base64 prefix
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, '')
    const imageBuffer = Buffer.from(base64Data, 'base64')

    // Resize image to 256x256 and convert to JPEG
    const resizedBuffer = await sharp(imageBuffer)
        .resize(256, 256, {
            fit: sharp.fit.cover,
            position: sharp.strategy.entropy, // focuses on most "interesting" part
        })
        .toFormat('jpeg')
        .toBuffer()

    // Get face embedding using resized image
    const resizedBase64 = `data:image/jpeg;base64,${resizedBuffer.toString('base64')}`
    const embedding = await getFaceEmbedding(resizedBase64)

    if (!embedding) throw new Error('No face detected')

    return {
        embedding,
        face_image: resizedBuffer,
    }
}

/**
 * Convert face_image BLOB (Buffer) to base64 data URI string for frontend preview
 * @param {Buffer} blobImage
 * @returns {string}
 */
function processBase64ImageFromBlob(blobImage) {
    if (!blobImage) return null
    return `data:image/jpeg;base64,${blobImage.toString('base64')}`
}

module.exports = {
    processFaceImage,
    processBase64ImageFromBlob,
}
