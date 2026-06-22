const User = require("../models/user.model");
const { verifyToken } = require("../utils/token");

const isAuth = (allowedRoles = []) => {
    return async (req, res, next) => {
        try {
            const token = req.headers.authorization?.replace("Bearer ", "");
            if (!token) {
                return res.status(401).json({ error: "No autorizado: token no proporcionado" });
            }

            const decoded = verifyToken(token);
            const user = await User.findById(decoded.id);

            if (!user) {
                return res.status(401).json({ error: "Token inválido o usuario no encontrado" });
            }

            req.user = user;

            if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
                return res.status(403).json({ error: "Acceso denegado: permisos insuficientes" });
            }

            next();
        } catch (error) {
            return res.status(401).json({ error: "Token inválido o sesión expirada" });
        }
    };
};

module.exports = { isAuth };