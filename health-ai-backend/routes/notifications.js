const express = require('express');
const router = express.Router();
const pool = require('../db');
const authorize = require('../middleware/authorize');

router.get('/', authorize, async (req, res) => {
    try {
        const notifications = await pool.query(
            'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC',
            [req.user.id]
        );
        res.json(notifications.rows);
    } catch (err) {
        res.status(500).send("Server Error");
    }
});

// Bildirimi okundu olarak işaretleme
router.patch('/:id/read', authorize, async (req, res) => {
    try {
        await pool.query('UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
        res.json({ message: "Marked as read" });
    } catch (err) {
        res.status(500).send("Server Error");
    }
});

module.exports = router;