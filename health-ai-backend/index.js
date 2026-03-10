const express = require('express');
const cors = require('cors');
const pool = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json()); // Gelen JSON request body'lerini parse etmek için

const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

const postRoutes = require('./routes/posts');
app.use('/api/posts', postRoutes);

const meetingRoutes = require('./routes/meetings');
app.use('/api/meetings', meetingRoutes);

const adminRoutes = require('./routes/admin');
app.use('/api/admin', adminRoutes);

const profileRoutes = require('./routes/profile');
app.use('/api/profile', profileRoutes);

const notificationRoutes = require('./routes/notifications');
app.use('/api/notifications', notificationRoutes);

// Test Endpoint
app.get('/api/test', async (req, res) => {
    try {
        // Database'e basit bir query atarak bağlantıyı test ediyoruz
        const result = await pool.query('SELECT current_timestamp');
        res.json({
            message: "HEALTH AI Backend is running!",
            db_time: result.rows[0].current_timestamp
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// Server'ı başlat
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});