const express = require('express');
const router = express.Router();
const pool = require('../db');
const authorize = require('../middleware/authorize');

router.post('/', authorize, async (req, res) => {
    try {
        const { post_id, nda_accepted, proposed_times } = req.body;
        const requester_id = req.user.id;

        if (!nda_accepted) return res.status(400).json({ error: "You must accept the NDA." });

        const newRequest = await pool.query(
            `INSERT INTO meeting_requests (post_id, requester_id, nda_accepted, proposed_times) VALUES ($1, $2, $3, $4) RETURNING *`,
            [post_id, requester_id, nda_accepted, proposed_times]
        );

        await pool.query(
            'INSERT INTO activity_logs (user_id, action_type, action_code, target_details) VALUES ($1, $2, $3, $4)',
            [requester_id, 'Meeting Request Sent', 'ACT-' + Math.floor(1000 + Math.random() * 9000), JSON.stringify({ post_id })]
        );

        // Post sahibine bildirim gönder
        const postOwner = await pool.query('SELECT user_id FROM posts WHERE id = $1', [post_id]);
        await pool.query(
            'INSERT INTO notifications (user_id, message) VALUES ($1, $2)',
            [postOwner.rows[0].user_id, 'You have a new meeting request.']
        );

        res.json({ message: "Meeting request sent successfully", request: newRequest.rows[0] });
    } catch (err) {
        res.status(500).send("Server Error");
    }
});

router.patch('/:id/status', authorize, async (req, res) => {
    try {
        const { id } = req.params; 
        const { status } = req.body; 
        const userId = req.user.id;

        const requestQuery = await pool.query(
            `SELECT mr.*, p.user_id as post_owner_id, p.title as post_title FROM meeting_requests mr JOIN posts p ON mr.post_id = p.id WHERE mr.id = $1`,
            [id]
        );

        if (requestQuery.rows.length === 0) return res.status(404).json({ error: "Meeting request not found." });
        const meetingRequest = requestQuery.rows[0];

        if (meetingRequest.post_owner_id !== userId) return res.status(403).json({ error: "Not authorized." });

        const updatedRequest = await pool.query('UPDATE meeting_requests SET status = $1 WHERE id = $2 RETURNING *', [status, id]);

        if (status === 'accepted') {
            await pool.query('UPDATE posts SET status = $1 WHERE id = $2', ['meeting_scheduled', meetingRequest.post_id]);
        }

        await pool.query(
            'INSERT INTO activity_logs (user_id, action_type, action_code, target_details) VALUES ($1, $2, $3, $4)',
            [userId, `Meeting Request ${status}`, 'ACT-' + Math.floor(1000 + Math.random() * 9000), JSON.stringify({ request_id: id, new_status: status })]
        );

        // Requesti atan kişiye sonuç bildirimi gönder
        await pool.query(
            'INSERT INTO notifications (user_id, message) VALUES ($1, $2)',
            [meetingRequest.requester_id, `Your meeting request for '${meetingRequest.post_title}' has been ${status}.`]
        );

        res.json({ message: `Meeting request ${status}`, request: updatedRequest.rows[0] });
    } catch (err) {
        res.status(500).send("Server Error");
    }
});

module.exports = router;