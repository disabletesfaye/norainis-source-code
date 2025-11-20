const express = require('express');
const router = express.Router();
const db = require('../db');
const jwtUtils = require('../utils/jwtUtils');
const { computeEuclidean, getFaceEmbedding } = require('../utils/faceUtils');
const { processFaceImage } = require('../utils/imageUtils');

router.post('/register', async (req, res) => {
  const { name, email, password, image } = req.body;

  const processed = await processFaceImage(image)
  const embedding = processed.embedding
  const base64Data = processed.face_image

  const sql = 'INSERT INTO users (name, email, password, face_embedding, role, face_image, total_leaves) VALUES (?, ?, ?, ?, ?, ?, ?)';
  db.query(sql, [name, email, password, JSON.stringify(embedding), 'HR', base64Data, 22], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Registered successfully' });
  });
});

router.post('/facial-login', async (req, res) => {
  const { email, image } = req.body;

  if (!email || !image) {
    return res.status(400).json({ error: 'Email and image are required' });
  }

  try {
    const newEmbedding = await getFaceEmbedding(image);
    if (!newEmbedding) return res.status(400).json({ error: 'No face detected in input image' });

    // Query user by email
    db.query(
      'SELECT id, email, role, face_image FROM users WHERE email = ? AND face_image IS NOT NULL',
      [email],
      async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });

        if (results.length === 0) {
          return res.status(404).json({ error: 'User not found or face not registered' });
        }

        const user = results[0];
        const base64Image = `data:image/jpeg;base64,${user.face_image.toString('base64')}`;
        const storedEmbedding = await getFaceEmbedding(base64Image);
        if (!storedEmbedding) {
          return res.status(400).json({ error: 'Stored face image is invalid or corrupted' });
        }

        const distance = computeEuclidean(newEmbedding, storedEmbedding);
        console.log(distance)
        if (distance < 0.65) { // or tune this threshold based on testing
          const token = jwtUtils.createToken(user.id, user.email, user.role);
          return res.status(200).json({ message: 'Login successful', token });
        } else {
          return res.status(401).json({ error: 'Face does not match for this email' });
        }
      }
    );
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message || 'Failed to process image' });
  }
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const sql = 'SELECT * FROM users WHERE email = ? AND password = ?';

  db.query(sql, [email, password], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });

    if (results.length > 0) {
      const user = results[0];
      const token = jwtUtils.createToken(user.id, user.email, user.role);
      res.json({ message: 'Login successful', token });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  });
});


module.exports = router;
