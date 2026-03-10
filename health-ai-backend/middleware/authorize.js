const jwt = require('jsonwebtoken');
require('dotenv').config();

module.exports = function(req, res, next) {
    // 1. Request header'dan token'ı alıyoruz (Genelde "Bearer <token>" formatında gelir)
    const authHeader = req.header('Authorization');

    // Token yoksa işlemi reddediyoruz
    if (!authHeader) {
        return res.status(401).json({ error: "No token, authorization denied." });
    }

    try {
        // "Bearer " kısmını ayırıp sadece token string'ini alıyoruz
        const token = authHeader.split(" ")[1];

        // 2. Token'ı secret key ile doğruluyoruz
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 3. Payload içindeki kullanıcı bilgilerini request objesine ekliyoruz
        req.user = decoded; 
        
        // İşlemin başarılı olduğunu ve endpoint'in çalışmaya devam edebileceğini belirtiyoruz
        next();
    } catch (err) {
        res.status(401).json({ error: "Token is not valid." });
    }
};