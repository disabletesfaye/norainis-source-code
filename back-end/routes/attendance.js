const express = require('express')
const router = express.Router()
const db = require('../db')
const jwtUtils = require('../utils/jwtUtils')
const { getDistanceFromLatLonInMeters } = require('../utils/geoUtils')

// GET today's attendance
router.get('/today', jwtUtils.verifyToken, (req, res) => {
  const userId = req.user.id
  db.query(
    'SELECT * FROM attendance WHERE user_id = ? AND DATE(clock_in) = CURDATE()',
    [userId],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message })
      res.json(results[0] || null)
    }
  )
})

// POST clock in
router.post('/clock-in', jwtUtils.verifyToken, (req, res) => {
  const userId = req.user.id
  const { latitude, longitude } = req.body

  // Find the nearest location within radius
  db.query('SELECT * FROM locations', (err, locations) => {
    if (err) return res.status(500).json({ error: err.message })

    const match = locations.find(loc => {
      const dist = getDistanceFromLatLonInMeters(latitude, longitude, loc.latitude, loc.longitude)
      return dist <= loc.radius_m
    })

    if (!match) {
      return res.status(400).json({ error: 'You are not within any allowed location' })
    }

    // Record clock-in
    db.query(
      'INSERT INTO attendance (user_id, clock_in, location_id) VALUES (?, NOW(), ?)',
      [userId, match.id],
      (err) => {
        if (err) return res.status(500).json({ error: err.message })
        res.json({ message: 'Clock-in successful', location: match.name })
      }
    )
  })
})

// POST clock out
router.post('/clock-out', jwtUtils.verifyToken, (req, res) => {
  const userId = req.user.id

  db.query(
    'UPDATE attendance SET clock_out = NOW() WHERE user_id = ? AND DATE(clock_in) = CURDATE() AND clock_out IS NULL',
    [userId],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message })
      if (result.affectedRows === 0) {
        return res.status(400).json({ error: 'No active clock-in found for today' })
      }
      res.json({ message: 'Clock-out successful' })
    }
  )
})

router.get('/report', jwtUtils.verifyToken, (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'HR') {
    return res.status(403).json({ message: 'Access denied' });
  }

  const { month } = req.query;
  if (!month) return res.status(400).json({ message: 'Month is required' });

  const sql = `
    SELECT 
      u.id AS user_id,
      u.name,
      'attendance' AS type,
      a.clock_in AS start,
      a.clock_out AS end,
      NULL AS leave_type,
      NULL AS reason
    FROM attendance a
    JOIN users u ON a.user_id = u.id
    WHERE DATE_FORMAT(a.clock_in, '%Y-%m') = ?

    UNION

    SELECT 
      u.id AS user_id,
      u.name,
      'leave' AS type,
      l.start_date AS start,
      l.end_date AS end,
      l.leave_type,
      l.reason
    FROM leaves l
    JOIN users u ON l.user_id = u.id
    WHERE l.status = 'approved' AND DATE_FORMAT(l.start_date, '%Y-%m') = ?

    ORDER BY name, start
  `;

  db.query(sql, [month, month], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

router.get('/history', jwtUtils.verifyToken, (req, res) => {
  const userId = req.user.id

  const sql = `
    SELECT a.id, a.clock_in, a.clock_out, l.name AS location_name
    FROM attendance a
    LEFT JOIN locations l ON a.location_id = l.id
    WHERE a.user_id = ?
    ORDER BY DATE(a.clock_in) DESC, TIME(a.clock_in) DESC
  `

  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json(results)
  })
})

router.get('/allHistory', jwtUtils.verifyToken, (req, res) => {
  const sql = `
    SELECT a.id, a.clock_in, a.clock_out, l.name AS location_name, usr.name
    FROM attendance a
    LEFT JOIN locations l ON a.location_id = l.id
    LEFT JOIN users usr on usr.id = a.user_id
    ORDER BY DATE(a.clock_in) DESC, TIME(a.clock_in) DESC
  `

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json(results)
  })
})

router.get('/stats/:userId', jwtUtils.verifyToken, (req, res) => {
  const { userId } = req.params
  const { month } = req.query // format: YYYY-MM

  if (!month) return res.status(400).json({ message: 'Month is required' })

  const startDate = `${month}-01`
  const endDate = `${month}-31`

  const sql = `
    SELECT DATE(clock_in) AS date, TIME(clock_in) AS time
    FROM attendance
    WHERE user_id = ? AND clock_in BETWEEN ? AND ?
  `

  db.query(sql, [userId, startDate, endDate], (err, results) => {
    if (err) return res.status(500).json({ error: err.message })

    const clockedInDates = new Set()
    let lateCount = 0

    results.forEach(row => {
      clockedInDates.add(row.date)
      if (row.time > '09:00:00') lateCount++
    })

    const totalWorkingDays = getWorkingDaysInMonth(month)

    res.json({
      working_days: totalWorkingDays,
      clocked_in: clockedInDates.size,
      late_days: lateCount
    })
  })
})

// 🔧 Helper to get Mon–Fri days in the month
function getWorkingDaysInMonth(monthStr) {
  const [year, month] = monthStr.split('-').map(Number)
  const daysInMonth = new Date(year, month, 0).getDate()
  let count = 0

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month - 1, day)
    const dayOfWeek = date.getDay()
    if (dayOfWeek >= 1 && dayOfWeek <= 5) count++ // Mon–Fri
  }

  return count
}

module.exports = router
