const User = require("../models/user.model");
const bcrypt = require("bcrypt");
const { generateToken } = require("../utils/token");
const { deleteImgCloudinary } = require("../utils/cloudinary.util");

// POST /api/users/register — público
const registerUser = async (req, res) => {
    try {
        const userExist = await User.findOne({ email: req.body.email });
        if (userExist) return res.status(400).json({ error: "El usuario ya existe" });

        const user = new User(req.body);
        if (req.file) {
            user.imgUrl = req.file.path;
            user.imgId = req.file.filename;
        }

        const saved = await user.save();
        return res.status(201).json(saved);
    } catch (err) {
        if (req.file?.filename) await deleteImgCloudinary(req.file.filename);
        return res.status(400).json({ error: "Error registrando usuario", detalles: err.message });
    }
};

// POST /api/users/login — público
const loginUser = async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        if (!user) return res.status(400).json({ error: "Credenciales incorrectas" });

        const validPassword = bcrypt.compareSync(req.body.password, user.password);
        if (!validPassword) return res.status(400).json({ error: "Credenciales incorrectas" });

        const token = generateToken(user._id, user.email);
        return res.status(200).json({ token });
    } catch (err) {
        return res.status(400).json({ error: "Error en el login" });
    }
};

// DELETE /api/users/:id — propio usuario o admin
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const requestingUser = req.user;

        if (requestingUser.role !== "admin" && requestingUser._id.toString() !== id) {
            return res.status(403).json({ error: "No puedes eliminar la cuenta de otro usuario" });
        }

        const deleted = await User.findByIdAndDelete(id);
        if (!deleted) return res.status(404).json({ error: "Usuario no encontrado" });
        if (deleted.imgId) await deleteImgCloudinary(deleted.imgId);

        return res.status(200).json({ mensaje: "Usuario eliminado correctamente" });
    } catch (err) {
        return res.status(400).json({ error: "Error eliminando usuario", detalles: err.message });
    }
};

// PATCH /api/users/:id/role — solo admin
const changeUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!["user", "admin"].includes(role)) {
            return res.status(400).json({ error: "Rol inválido" });
        }

        const updated = await User.findByIdAndUpdate(id, { role }, { new: true });
        if (!updated) return res.status(404).json({ error: "Usuario no encontrado" });

        return res.status(200).json(updated);
    } catch (err) {
        return res.status(400).json({ error: "Error cambiando el rol", detalles: err.message });
    }
};

// POST /api/users/:id/recipes — usuario autenticado
const addRecipeToUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { recipeId } = req.body;

        const user = await User.findById(id);
        if (!user) return res.status(404).json({ error: "Usuario no encontrado" });

        // Evitar duplicados
        if (user.recipes.includes(recipeId)) {
            return res.status(400).json({ error: "La receta ya está en tu lista" });
        }

        user.recipes.push(recipeId);
        await user.save();

        return res.status(200).json(user);
    } catch (err) {
        return res.status(400).json({ error: "Error añadiendo receta", detalles: err.message });
    }
};

// GET /api/users/:id — usuario autenticado
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).populate("recipes");
        if (!user) return res.status(404).json({ error: "Usuario no encontrado" });
        return res.status(200).json(user);
    } catch (err) {
        return res.status(400).json({ error: "Error obteniendo usuario" });
    }
};

module.exports = { registerUser, loginUser, deleteUser, changeUserRole, addRecipeToUser, getUserById };