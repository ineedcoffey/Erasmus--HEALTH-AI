const express = require('express');
const router = express.Router();
const pool = require('../db');
const authorize = require('../middleware/authorize');

// Tüm profil işlemleri giriş yapmayı gerektirir
router.use(authorize);

// GET /api/profile - Kullanıcı bilgilerini getir
router.get('/', async (req, res) => {
    try {
        // GET /api/profile kısmındaki query'yi değiştir:
const user = await pool.query(
    'SELECT id, email, full_name, role, is_verified, created_at FROM users WHERE id = $1', 
    [req.user.id]
);
        res.json(user.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// GET /api/profile/export - Kullanıcının tüm verilerini dışa aktar (GDPR)
router.get('/export', async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Kullanıcı bilgileri
        const user = await pool.query('SELECT id, email, role, created_at FROM users WHERE id = $1', [userId]);
        
        // Kullanıcının postları
        const posts = await pool.query('SELECT * FROM posts WHERE user_id = $1', [userId]);
        
        // Kullanıcının toplantı talepleri
        const meetings = await pool.query('SELECT * FROM meeting_requests WHERE requester_id = $1', [userId]);

        // Verileri tek bir JSON objesinde birleştiriyoruz
        const exportData = {
            user_profile: user.rows[0],
            my_posts: posts.rows,
            my_meeting_requests: meetings.rows
        };

        // İndirilebilir bir JSON dosyası olarak gönderiyoruz
        res.header('Content-Type', 'application/json');
        res.attachment('health_ai_personal_data.json');
        return res.send(JSON.stringify(exportData, null, 2));

    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// DELETE /api/profile - Hesabı ve tüm verileri sil (GDPR)
router.delete('/', async (req, res) => {
    try {
        const userId = req.user.id;

        // ON DELETE CASCADE sayesinde users tablosundan silindiğinde 
        // bu kullanıcıya ait posts, meeting_requests ve activity_logs kayıtları da otomatik silinir.
        const deletedUser = await pool.query('DELETE FROM users WHERE id = $1 RETURNING email', [userId]);

        if (deletedUser.rows.length === 0) {
            return res.status(404).json({ error: "User not found." });
        }

        res.json({ message: "Account and all associated data permanently deleted." });

    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

module.exports = router;