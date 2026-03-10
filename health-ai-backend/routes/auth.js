const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');
require('dotenv').config();

// Sadece .edu ve .edu.tr uzantılarına izin veren validasyon fonksiyonu
const isValidEduEmail = (email) => {
    return email.endsWith('.edu') || email.endsWith('.edu.tr');
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        // POST /api/auth/register içindeki veritabanına yazma kısmını güncelle:
const { email, password, role, full_name } = req.body; // full_name eklendi

        // 1. Email Validasyonu (FR-01 gereksinimi)
        if (!isValidEduEmail(email)) {
            return res.status(400).json({ error: "Only institutional .edu or .edu.tr emails are allowed." });
        }

        // 2. Kullanıcı zaten var mı kontrolü
        const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            return res.status(400).json({ error: "User already exists." });
        }

        // 3. Şifreyi bcrypt ile hash'leme
        const saltRounds = 10;
        const salt = await bcrypt.genSalt(saltRounds);
        const bcryptPassword = await bcrypt.hash(password, salt);

        const newUser = await pool.query(
    'INSERT INTO users (email, password_hash, role, is_verified, full_name) VALUES ($1, $2, $3, $4, $5) RETURNING id, email, role, full_name',
    [email, bcryptPassword, role, true, full_name]
);

const actionCode = 'ACT-' + Math.floor(1000 + Math.random() * 9000);
await pool.query(
    'INSERT INTO activity_logs (user_id, action_type, action_code, target_details) VALUES ($1, $2, $3, $4)',
    [newUser.rows[0].id, 'New User Registration', actionCode, JSON.stringify({ email: email, role: role })]
);
        res.json({ message: "Registration successful!", user: newUser.rows[0] });

    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Kullanıcıyı bulma
        const user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (user.rows.length === 0) {
            return res.status(401).json({ error: "Invalid Credentials" });
        }

        // 2. Şifre doğruluğunu kontrol etme
        const validPassword = await bcrypt.compare(password, user.rows[0].password_hash);
        if (!validPassword) {
            return res.status(401).json({ error: "Invalid Credentials" });
        }

        // 3. JWT oluşturma
        const token = jwt.sign(
            { id: user.rows[0].id, role: user.rows[0].role },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        // 4. Aktiviteyi loglama
        await pool.query(
            'INSERT INTO activity_logs (user_id, action_type) VALUES ($1, $2)',
            [user.rows[0].id, 'login']
        );

        res.json({ 
            message: "Login successful!",
            token, 
            user: { id: user.rows[0].id, email: user.rows[0].email, role: user.rows[0].role } 
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

module.exports = router;