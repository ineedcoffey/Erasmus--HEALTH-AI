const express = require('express');
const router = express.Router();
const pool = require('../db');
const authorize = require('../middleware/authorize');
const adminAuth = require('../middleware/adminAuth');

// Tüm admin endpoint'leri için hem login olmayı (authorize) hem de admin rolünü (adminAuth) zorunlu kılıyoruz
router.use(authorize, adminAuth);

// GET /api/admin/users - Tüm kullanıcıları listele (FR-40)
router.get('/users', async (req, res) => {
    try {
        const users = await pool.query(
            'SELECT id, email, role, is_verified, created_at FROM users ORDER BY created_at DESC'
        );
        res.json(users.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// DELETE /api/admin/posts/:id - Uygunsuz postu sil
router.delete('/posts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const deletedPost = await pool.query('DELETE FROM posts WHERE id = $1 RETURNING *', [id]);

        if (deletedPost.rows.length === 0) {
            return res.status(404).json({ error: "Post not found." });
        }

        // Activity log
        await pool.query(
            'INSERT INTO activity_logs (user_id, action_type, target_entity) VALUES ($1, $2, $3)',
            [req.user.id, 'admin_post_deleted', id]
        );

        res.json({ message: "Post successfully removed by admin.", post: deletedPost.rows[0] });
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// GET /api/admin/logs - Logları getir (Filtreleme destekli)
router.get('/logs', async (req, res) => {
    try {
        const { action_type } = req.query;
        let query = `
            SELECT al.*, u.email 
            FROM activity_logs al 
            JOIN users u ON al.user_id = u.id 
            WHERE 1=1
        `;
        const values = [];

        if (action_type) {
            query += ` AND al.action_type = $1`;
            values.push(action_type);
        }

        query += ` ORDER BY al.created_at DESC`;

        const logs = await pool.query(query, values);
        res.json(logs.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// GET /api/admin/logs/export - Logları CSV formatında export et
router.get('/logs/export', async (req, res) => {
    try {
        const logs = await pool.query(
            `SELECT al.id, u.email, al.action_type, al.target_entity, al.created_at 
             FROM activity_logs al 
             JOIN users u ON al.user_id = u.id 
             ORDER BY al.created_at DESC`
        );

        // CSV başlıkları
        let csvData = "Log ID,User Email,Action Type,Target Entity,Created At\n";
        
        // Verileri CSV formatına çevirme
        logs.rows.forEach(row => {
            csvData += `"${row.id}","${row.email}","${row.action_type}","${row.target_entity || ''}","${row.created_at}"\n`;
        });

        // Response header'larını CSV indirecek şekilde ayarlıyoruz
        res.header('Content-Type', 'text/csv');
        res.attachment('health_ai_activity_logs.csv');
        return res.send(csvData);

    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// DELETE /api/admin/users/:id - Kullanıcıyı sil (Suspend / Deactivate)
router.delete('/users/:id', async (req, res) => {
    try {
        const deletedUser = await pool.query('DELETE FROM users WHERE id = $1 RETURNING *', [req.params.id]);
        
        const actionCode = 'ACT-' + Math.floor(1000 + Math.random() * 9000);
        await pool.query(
            'INSERT INTO activity_logs (user_id, action_type, action_code, target_details) VALUES ($1, $2, $3, $4)',
            [req.user.id, 'User Account Deleted', actionCode, JSON.stringify({ deleted_email: deletedUser.rows[0].email })]
        );
        res.json({ message: "User deleted" });
    } catch (err) {
        res.status(500).send("Server Error");
    }
});

// GET /api/admin/logs güncellemesi - action_code ve target_details dahil edilecek şekilde query'i değiştir:
// SELECT al.*, u.email, u.full_name FROM activity_logs al JOIN users u ON al.user_id = u.id WHERE 1=1

module.exports = router;