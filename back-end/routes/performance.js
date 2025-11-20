const express = require('express');
const router = express.Router();
const db = require('../db');
const jwtUtils = require('../utils/jwtUtils');

router.post('', jwtUtils.verifyToken, (req, res) => {
    const { user_id, evaluation_month, score, comments } = req.body;

    if (req.user.role !== 'admin' && req.user.role !== 'HR') {
        return res.status(403).json({ message: 'Access denied' });
    }

    const sql = `
    INSERT INTO employee_performance (user_id, evaluated_by, evaluation_month, score, comments)
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE score = VALUES(score), comments = VALUES(comments)
  `;

    db.query(sql, [user_id, req.user.id, evaluation_month, score, comments], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Evaluation saved successfully' });
    });
});


router.get('/all', jwtUtils.verifyToken, (req, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'HR') {
        return res.status(403).json({ message: 'Access denied' })
    }

    const { month } = req.query
    if (!month) return res.status(400).json({ message: 'Month is required' })

    const sql = `
    SELECT ep.*, 
            u.name AS employee_name, 
            e.name AS evaluator_name
        FROM employee_performance ep
        JOIN users u ON ep.user_id = u.id
        JOIN users e ON ep.evaluated_by = e.id
        WHERE LEFT(ep.evaluation_month, 7) = ?
        ORDER BY ep.evaluation_month DESC
    `

    db.query(sql, [month], (err, results) => {
        if (err) return res.status(500).json({ error: err.message })
        res.json(results)
    })
});

// Staff can view their own performance history
router.get('/me', jwtUtils.verifyToken, (req, res) => {
    // Only staff can access this route
    if (req.user.role !== 'staff') {
        return res.status(403).json({ message: 'Access denied' });
    }

    const sql = `
        SELECT ep.*, u.name as evaluator_name
        FROM employee_performance ep
        JOIN users u ON ep.evaluated_by = u.id
        WHERE ep.user_id = ?
        ORDER BY ep.evaluation_month DESC
    `;

    db.query(sql, [req.user.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

router.get('/:userId', jwtUtils.verifyToken, (req, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'HR') {
        return res.status(403).json({ message: 'Access denied' });
    }

    const sql = `
    SELECT ep.*, u.name as evaluator_name
    FROM employee_performance ep
    JOIN users u ON ep.evaluated_by = u.id
    WHERE ep.user_id = ?
    ORDER BY ep.evaluation_month DESC
  `;

    db.query(sql, [req.params.userId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

module.exports = router;