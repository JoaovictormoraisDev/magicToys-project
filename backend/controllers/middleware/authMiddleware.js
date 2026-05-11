const jwt = require("jsonwebtoken");

const SECRET = "segredoJWT";

module.exports = (req, res, next) => {

    const token = req.headers["authorization"];

    if (!token) {
        return res.status(401).json({ message: "Token não fornecido" });
    }

    try {

        const decoded = jwt.verify(token, SECRET);
        req.user = decoded;

        next();

    } catch (err) {
        return res.status(401).json({ message: "Token inválido" });
    }
};