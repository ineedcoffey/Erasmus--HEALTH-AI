module.exports = function(req, res, next) {
    // req.user objesi bir önceki 'authorize' middleware'inden geliyor
    if (req.user && req.user.role === 'admin') {
        next(); // Kullanıcı admin ise işleme devam et
    } else {
        res.status(403).json({ error: "Access denied. Admin role required." });
    }
};