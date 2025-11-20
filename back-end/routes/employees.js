const express = require('express');
const router = express.Router();
const db = require('../db');
const jwtUtils = require('../utils/jwtUtils');
const { processFaceImage } = require('../utils/imageUtils');

router.get('', jwtUtils.verifyToken, (req, res) => {
    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 15
    const offset = (page - 1) * limit

    db.query(
        'SELECT id, name, role FROM users where id <> ? LIMIT ? OFFSET ?',
        [req.user.id, limit, offset],
        (err, rows) => {
            if (err) return res.status(500).json({ error: err.message })

            db.query('SELECT COUNT(*) as total FROM users', (err, countResult) => {
                if (err) return res.status(500).json({ error: err.message })

                res.json({
                    employees: rows,
                    total: countResult[0].total,
                })
            })
        }
    )
})

router.get('/:id', jwtUtils.verifyToken, (req, res) => {
    const id = req.params.id
    db.query(
        'SELECT id, name, email, role, total_leaves, password, face_image FROM users WHERE id = ?',
        [id],
        (err, results) => {
            if (err) return res.status(500).json({ error: err.message })
            if (results.length === 0) return res.status(404).json({ message: 'User not found' })

            const user = results[0]

            // Convert face_image BLOB to base64 string (if exists)
            if (user.face_image) {
                const base64Image = Buffer.from(user.face_image).toString('base64')
                user.face_image = `data:image/jpeg;base64,${base64Image}`
            }

            res.json(user)
        }
    )
})


router.post('', jwtUtils.verifyToken, async (req, res) => {
    const { name, email, password, role, faceImage, total_leaves } = req.body
    let face_embedding = null
    let face_image = null

    if (faceImage) {
        const processed = await processFaceImage(faceImage)
        face_embedding = processed.embedding
        face_image = processed.face_image
    }

    const sql = `
    INSERT INTO users (name, email, password, role, face_embedding, face_image, total_leaves)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `
    db.query(
        sql,
        [name, email, password, role, JSON.stringify(face_embedding), face_image, total_leaves || 0],
        (err) => {
            if (err) return res.status(500).json({ error: err.message })
            res.json({ message: 'User created' })
        }
    )
})

router.put('/:id', jwtUtils.verifyToken, async (req, res) => {
    const { name, email, password, role, faceImage, total_leaves } = req.body
    const id = req.params.id
    const updates = ['name = ?', 'role = ?', 'total_leaves = ?']
    const values = [name, role, total_leaves || 0]

    if (password) {
        updates.push('password = ?')
        values.push(password)
    }

    if (email) {
        updates.push('email = ?')
        values.push(email)
    }

    if (faceImage) {
        try {
            const processed = await processFaceImage(faceImage)
            const embedding = processed.embedding
            const face_image_buffer = processed.face_image

            updates.push('face_embedding = ?', 'face_image = ?')
            values.push(JSON.stringify(embedding), face_image_buffer)
        } catch (err) {
            return res.status(400).json({ error: 'Failed to process face image' })
        }
    }

    values.push(id)

    const sql = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`
    db.query(sql, values, (err) => {
        if (err) return res.status(500).json({ error: err.message })
        res.json({ message: 'User updated' })
    })
})

router.delete('/:id', jwtUtils.verifyToken, (req, res) => {
    const id = req.params.id
    db.query('DELETE FROM users WHERE id = ?', [id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message })
        if (result.affectedRows === 0) return res.status(404).json({ message: 'User not found' })
        res.json({ message: 'User deleted successfully' })
    })
})

module.exports = router