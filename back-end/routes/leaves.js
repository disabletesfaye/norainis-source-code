const express = require('express')
const router = express.Router()
const db = require('../db')
const jwtUtils = require('../utils/jwtUtils')

// GET /leaves/my — get my leave applications
router.get('/my', jwtUtils.verifyToken, (req, res) => {
  const userId = req.user.id
  const sql = `SELECT * FROM leaves WHERE user_id = ? ORDER BY created_at DESC`
  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json(results)
  })
})

router.post('/', jwtUtils.verifyToken, (req, res) => {
  const userId = req.user.id
  const { leave_type, start_date, end_date, reason } = req.body

  if (!leave_type || !start_date || !end_date) {
    return res.status(400).json({ message: 'Missing required fields' })
  }

  // Step 1: Check for overlapping leaves (excluding rejected)
  const conflictSql = `
    SELECT * FROM leaves
    WHERE user_id = ?
      AND status != 'rejected'
      AND (
        (start_date <= ? AND end_date >= ?) OR
        (start_date <= ? AND end_date >= ?) OR
        (start_date >= ? AND end_date <= ?)
      )
  `
  const params = [
    userId,
    start_date, start_date,
    end_date, end_date,
    start_date, end_date
  ]

  db.query(conflictSql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message })

    if (results.length > 0) {
      return res.status(409).json({
        message: 'You have already applied for leave on one or more of the selected dates.'
      })
    }

    // Step 2: Insert the leave
    const insertSql = `
      INSERT INTO leaves (user_id, leave_type, start_date, end_date, reason)
      VALUES (?, ?, ?, ?, ?)
    `
    db.query(insertSql, [userId, leave_type, start_date, end_date, reason || null], (err2) => {
      if (err2) return res.status(500).json({ error: err2.message })
      res.json({ message: 'Leave application submitted successfully' })
    })
  })
})


// PUT /leaves/:id/status — update status (admin or HR)
router.put('/:id/status', jwtUtils.verifyToken, (req, res) => {
  const { role } = req.user
  if (role !== 'admin' && role !== 'HR') {
    return res.status(403).json({ message: 'Unauthorized' })
  }

  const leaveId = req.params.id
  const { status } = req.body
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' })
  }

  const sql = `UPDATE leaves SET status = ? WHERE id = ?`
  db.query(sql, [status, leaveId], (err) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json({ message: 'Status updated' })
  })
})

// GET /leaves/unrecommended-dates — for the smart suggestion
router.get('/unrecommended-dates', jwtUtils.verifyToken, (req, res) => {
  const userId = req.user.id
  const threshold = 3

  const sql = `
    SELECT DISTINCT full_date AS date FROM (
      -- A. Popular leave dates (≥ threshold)
      SELECT DATE_FORMAT(DATE_ADD(l.start_date, INTERVAL seq DAY), '%Y-%m-%d') AS full_date
      FROM leaves l
      JOIN (
        SELECT 0 AS seq UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
        UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9
        UNION ALL SELECT 10
      ) seqs
      ON seq <= DATEDIFF(l.end_date, l.start_date)
      WHERE l.status = 'approved'

      UNION ALL

      -- B. Dates this user has applied (not rejected)
      SELECT DATE_FORMAT(DATE_ADD(l.start_date, INTERVAL seq DAY), '%Y-%m-%d') AS full_date
      FROM leaves l
      JOIN (
        SELECT 0 AS seq UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
        UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9
        UNION ALL SELECT 10
      ) seqs
      ON seq <= DATEDIFF(l.end_date, l.start_date)
      WHERE l.user_id = ? AND l.status != 'rejected'
    ) AS all_dates
    GROUP BY full_date
    HAVING COUNT(*) >= ? OR COUNT(*) >= 1
    ORDER BY full_date
  `

  db.query(sql, [userId, threshold], (err, results) => {
    if (err) return res.status(500).json({ error: err.message })

    const dates = results.map(row => row.date) // Already formatted as "YYYY-MM-DD"
    res.json(dates)
  })
})


router.get('/balance', jwtUtils.verifyToken, (req, res) => {
  const userId = req.user.id
  const currentYear = new Date().getFullYear()

  const userSql = 'SELECT total_leaves FROM users WHERE id = ?'
  const leaveSql = `
    SELECT SUM(DATEDIFF(end_date, start_date) + 1) AS applied_days
    FROM leaves
    WHERE user_id = ? 
      AND status != 'rejected' 
      AND YEAR(start_date) = ?
  `

  db.query(userSql, [userId], (err, userResults) => {
    if (err) return res.status(500).json({ error: err.message })
    if (userResults.length === 0) return res.status(404).json({ message: 'User not found' })

    const total_leaves = userResults[0].total_leaves || 0

    db.query(leaveSql, [userId, currentYear], (err2, leaveResults) => {
      if (err2) return res.status(500).json({ error: err2.message })

      const applied_days = leaveResults[0].applied_days || 0
      const remaining = total_leaves - applied_days

      res.json({
        total_leaves,
        applied_days,
        remaining_leaves: Math.max(remaining, 0)
      })
    })
  })
})

router.get('/pending', jwtUtils.verifyToken, (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'HR') {
    return res.status(403).json({ message: 'Access denied' })
  }

  const sql = `
    SELECT l.id, l.user_id, u.name, l.leave_type, l.start_date, l.end_date, l.reason, l.created_at
    FROM leaves l
    JOIN users u ON l.user_id = u.id
    WHERE l.status = 'applied'
    ORDER BY l.created_at DESC
  `

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json(results)
  })
})

router.post('/:id/decision', jwtUtils.verifyToken, (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'HR') {
    return res.status(403).json({ message: 'Access denied' })
  }

  const id = req.params.id
  const { decision } = req.body

  if (!['approved', 'rejected'].includes(decision)) {
    return res.status(400).json({ message: 'Invalid decision' })
  }

  const sql = `UPDATE leaves SET status = ? WHERE id = ?`

  db.query(sql, [decision, id], (err) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json({ message: `Leave ${decision}` })
  })
})

// GET /leaves/all
router.get('/all', jwtUtils.verifyToken, (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'HR') {
    return res.status(403).json({ message: 'Access denied' })
  }

  const sql = `
    SELECT l.id, l.user_id, u.name, l.leave_type, l.start_date, l.end_date,
           l.reason, l.status, l.created_at
    FROM leaves l
    JOIN users u ON l.user_id = u.id
    ORDER BY l.created_at DESC
  `

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json(results)
  })
})


module.exports = router
