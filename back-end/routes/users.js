const express = require('express');
const router = express.Router();
const db = require('../db');
const jwtUtils = require('../utils/jwtUtils');
const { processFaceImage, processBase64ImageFromBlob } = require('../utils/imageUtils');

router.get('/profile', jwtUtils.verifyToken, async (req, res) => {
    const sql = 'SELECT * FROM users WHERE id = ?'

    db.query(sql, [req.user.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message })

        if (results.length > 0) {
            const user = results[0]
            let faceImageBase64 = null

            if (user.face_image) {
                faceImageBase64 = processBase64ImageFromBlob(user.face_image)
            }

            res.json({
                name: user.name,
                email: user.email,
                total_leaves: user.total_leaves,
                role: user.role,
                faceImage: faceImageBase64,
            })
        } else {
            res.status(401).json({ message: 'No Data Found' })
        }
    })
})


router.put('/profile', jwtUtils.verifyToken, async (req, res) => {
    const { name, password, faceImage } = req.body

    try {
        let sql = 'UPDATE users SET name = ?'
        const values = [name]

        if (password) {
            sql += ', password = ?'
            values.push(password)
        }

        let embedding = null
        let faceBuffer = null

        if (faceImage) {

            const processed = await processFaceImage(faceImage)
            embedding = processed.embedding
            faceBuffer = processed.face_image

            sql += ', face_embedding = ?, face_image = ?'
            values.push(JSON.stringify(embedding), faceBuffer)
        }

        sql += ' WHERE id = ?'
        values.push(req.user.id)

        db.query(sql, values, (err) => {
            if (err) return res.status(500).json({ error: err.message })
            res.json({ message: 'Profile updated successfully' })
        })
    } catch (err) {
        console.error(err)
        res.status(500).json({ message: 'Server error' })
    }
});


module.exports = router;