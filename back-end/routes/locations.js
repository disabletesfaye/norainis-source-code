const express = require('express')
const router = express.Router()
const db = require('../db')
const jwtUtils = require('../utils/jwtUtils')

// GET all locations
router.get('', jwtUtils.verifyToken, (req, res) => {
  db.query('SELECT * FROM locations', (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json(results)
  })
})

// POST add location
router.post('', jwtUtils.verifyToken, (req, res) => {
  const { name, latitude, longitude, radius_m } = req.body
  db.query(
    'INSERT INTO locations (name, latitude, longitude, radius_m) VALUES (?, ?, ?, ?)',
    [name, latitude, longitude, radius_m],
    (err) => {
      if (err) return res.status(500).json({ error: err.message })
      res.json({ message: 'Location added' })
    }
  )
})

// PUT update location
router.put('/:id', jwtUtils.verifyToken, (req, res) => {
  const { name, latitude, longitude, radius_m } = req.body
  db.query(
    'UPDATE locations SET name=?, latitude=?, longitude=?, radius_m=? WHERE id=?',
    [name, latitude, longitude, radius_m, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message })
      res.json({ message: 'Location updated' })
    }
  )
})

// DELETE location
router.delete('/:id', jwtUtils.verifyToken, (req, res) => {
  db.query('DELETE FROM locations WHERE id=?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json({ message: 'Location deleted' })
  })
})

module.exports = router
