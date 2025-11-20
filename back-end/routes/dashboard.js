const express = require('express')
const router = express.Router()
const db = require('../db')
const jwtUtils = require('../utils/jwtUtils')

// Middleware to protect all dashboard routes
router.use(jwtUtils.verifyToken)

router.get('/summary', async (req, res) => {
    const role = req.user.role

    if (role === 'admin' || role === 'HR') {
        const sql = `
      SELECT 
        (SELECT COUNT(*) FROM users WHERE role = 'staff') AS total_staff,
        (SELECT COUNT(*) FROM leaves WHERE status = 'applied') AS pending_leaves,
        (SELECT COUNT(*) FROM attendance WHERE DATE(clock_in) = CURDATE()) AS attendance_today,
        (SELECT ROUND(AVG(score), 2) FROM employee_performance WHERE LEFT(evaluation_month, 7) = LEFT(CURDATE(), 7)) AS avg_score
    `
        db.query(sql, (err, results) => {
            if (err) return res.status(500).json({ error: err.message })
            res.json(results[0])
        })
    } else {
        const sql = `
      SELECT
        (SELECT COUNT(*) FROM attendance WHERE user_id = ? AND LEFT(clock_in, 7) = LEFT(CURDATE(), 7)) AS my_attendance_this_month,
        (SELECT COUNT(*) FROM leaves WHERE user_id = ? AND status = 'approved' AND LEFT(start_date, 7) = LEFT(CURDATE(), 7)) AS my_approved_leaves,
        (SELECT ROUND(AVG(score), 2) FROM employee_performance WHERE user_id = ? AND LEFT(evaluation_month, 7) = LEFT(CURDATE(), 7)) AS my_score
    `
        db.query(sql, [req.user.id, req.user.id, req.user.id], (err, results) => {
            if (err) return res.status(500).json({ error: err.message })
            res.json(results[0])
        })
    }
})

router.get('/attendance-trend', (req, res) => {
    const { month } = req.query
    if (!month) return res.status(400).json({ error: 'Month is required' })

    const role = req.user.role
    const userId = req.user.id

    const sql = role === 'admin' || role === 'HR'
        ? `
      SELECT DATE(clock_in) AS date, COUNT(*) AS count
      FROM attendance
      WHERE LEFT(clock_in, 7) = ?
      GROUP BY DATE(clock_in)
      ORDER BY date ASC
    `
        : `
      SELECT DATE(clock_in) AS date, COUNT(*) AS count
      FROM attendance
      WHERE LEFT(clock_in, 7) = ? AND user_id = ?
      GROUP BY DATE(clock_in)
      ORDER BY date ASC
    `

    const params = role === 'admin' || role === 'HR' ? [month] : [month, userId]

    db.query(sql, params, (err, results) => {
        if (err) return res.status(500).json({ error: err.message })
        res.json(results)
    })
})

router.get('/leave-breakdown', (req, res) => {
    const { month } = req.query
    if (!month) return res.status(400).json({ error: 'Month is required' })

    const role = req.user.role
    const userId = req.user.id

    const sql = role === 'admin' || role === 'HR'
        ? `
      SELECT leave_type AS type, COUNT(*) AS count
      FROM leaves
      WHERE status = 'approved' AND LEFT(start_date, 7) = ?
      GROUP BY leave_type
    `
        : `
      SELECT leave_type AS type, COUNT(*) AS count
      FROM leaves
      WHERE status = 'approved' AND LEFT(start_date, 7) = ? AND user_id = ?
      GROUP BY leave_type
    `

    const params = role === 'admin' || role === 'HR' ? [month] : [month, userId]

    db.query(sql, params, (err, results) => {
        if (err) return res.status(500).json({ error: err.message })
        res.json(results)
    })
})

module.exports = router
