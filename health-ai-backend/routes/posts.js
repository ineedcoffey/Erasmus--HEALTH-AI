const express = require('express');
const router = express.Router();
const pool = require('../db');
const authorize = require('../middleware/authorize');

// Yardımcı fonksiyon: Rastgele ACT- kodu üretmek için
const generateActionCode = () => 'ACT-' + Math.floor(1000 + Math.random() * 9000);

// POST /api/posts - Yeni post oluştur
router.post('/', authorize, async (req, res) => {
    try {
        const { title, domain, expertise, city, description, stage, status } = req.body;
        const userId = req.user.id; 

        const newPost = await pool.query(
            `INSERT INTO posts (user_id, title, domain, expertise, city, description, stage, status) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
            [userId, title, domain, expertise, city, description, stage, status || 'draft']
        );

        // YENİ LOGLAMA YAPISI (action_code ve target_details ile)
        await pool.query(
            'INSERT INTO activity_logs (user_id, action_type, action_code, target_details) VALUES ($1, $2, $3, $4)',
            [userId, 'Post Created', generateActionCode(), JSON.stringify({ post_id: newPost.rows[0].id, title: title })]
        );

        res.json({ message: "Post created successfully", post: newPost.rows[0] });

    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// GET /api/posts - Postları listele ve filtrele
router.get('/', authorize, async (req, res) => {
    try {
        const { domain, city, expertise, status, search } = req.query;        
        let query = `
            SELECT p.*, u.email, u.role, u.full_name 
            FROM posts p 
            JOIN users u ON p.user_id = u.id 
            WHERE 1=1
        `;
        const values = [];
        let valueIndex = 1;

        if (domain) {
            query += ` AND p.domain ILIKE $${valueIndex}`;
            values.push(`%${domain}%`);
            valueIndex++;
        }
        if (city) {
            query += ` AND p.city ILIKE $${valueIndex}`;
            values.push(`%${city}%`);
            valueIndex++;
        }
        if (expertise) {
            query += ` AND p.expertise ILIKE $${valueIndex}`;
            values.push(`%${expertise}%`);
            valueIndex++;
        }
        if (status) {
            query += ` AND p.status = $${valueIndex}`;
            values.push(status);
            valueIndex++;
        } else {
            query += ` AND p.status = 'active'`;
        }
        if (search) {
            query += ` AND (p.title ILIKE $${valueIndex} OR p.description ILIKE $${valueIndex})`;
            values.push(`%${search}%`);
            valueIndex++;
        }

        query += ` ORDER BY p.created_at DESC`;

        const posts = await pool.query(query, values);
        res.json(posts.rows);

    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// GET /api/posts/:id - Tekil post detayını ve gelen talepleri getir
router.get('/:id', authorize, async (req, res) => {
    try {
        const { id } = req.params;
        
        const postQuery = await pool.query(
            `SELECT p.*, u.email, u.role, u.full_name FROM posts p JOIN users u ON p.user_id = u.id WHERE p.id = $1`, 
            [id]
        );
        
        if (postQuery.rows.length === 0) {
            return res.status(404).json({ error: "Post not found" });
        }
        
        const post = postQuery.rows[0];
        let meetingRequests = [];
        
        // ADMİN YETKİSİ EKLENDİ: Admin veya post sahibi requestleri görebilir
        if (post.user_id === req.user.id || req.user.role === 'admin') {
            const requestsQuery = await pool.query(
                `SELECT mr.*, u.email as requester_email, u.role as requester_role, u.full_name as requester_name
                 FROM meeting_requests mr 
                 JOIN users u ON mr.requester_id = u.id 
                 WHERE mr.post_id = $1 ORDER BY mr.created_at DESC`, 
                [id]
            );
            meetingRequests = requestsQuery.rows;
        }
        
        res.json({ post, meetingRequests });
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// PUT /api/posts/:id - Postu düzenle
router.put('/:id', authorize, async (req, res) => {
    try {
        const { id } = req.params;
        const { title, domain, expertise, city, description, stage, status } = req.body;
        
        const postCheck = await pool.query('SELECT user_id FROM posts WHERE id = $1', [id]);
        if (postCheck.rows.length === 0) {
            return res.status(404).json({ error: "Post not found" });
        }
        
        // ADMİN YETKİSİ EKLENDİ: Sadece post sahibi VE admin editleyebilir
        if (postCheck.rows[0].user_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: "Not authorized to edit this post" });
        }

        const updatedPost = await pool.query(
            `UPDATE posts 
             SET title = $1, domain = $2, expertise = $3, city = $4, description = $5, stage = $6, status = $7 
             WHERE id = $8 RETURNING *`,
            [title, domain, expertise, city, description, stage, status, id]
        );

        // YENİ LOGLAMA YAPISI
        await pool.query(
            'INSERT INTO activity_logs (user_id, action_type, action_code, target_details) VALUES ($1, $2, $3, $4)',
            [req.user.id, 'Post Edited', generateActionCode(), JSON.stringify({ post_id: id, new_status: status })]
        );

        res.json({ message: "Post updated successfully", post: updatedPost.rows[0] });

    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

module.exports = router;