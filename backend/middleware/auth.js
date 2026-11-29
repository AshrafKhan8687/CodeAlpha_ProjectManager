const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Pehle login karein" });
    }

    try {
        const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
        req.userId = decoded.id;
        next();
    } catch (err) {
        res.status(401).json({ message: "Session khatam ho gaya, dobara login karein" });
    }
};
