const Recipe = require("../models/recipe.model");
const { deleteImgCloudinary } = require("../utils/cloudinary.util");

// GET /api/recipes — público
const getRecipes = async (req, res) => {
    try {
        const recipes = await Recipe.find();
        return res.status(200).json(recipes);
    } catch (err) {
        return res.status(500).json({ error: "Error obteniendo las recetas" });
    }
};

// GET /api/recipes/:id — público
const getRecipeById = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        if (!recipe) return res.status(404).json({ error: "Receta no encontrada" });
        return res.status(200).json(recipe);
    } catch (err) {
        return res.status(400).json({ error: "ID inválido o error en la búsqueda" });
    }
};

// POST /api/recipes — solo admin
const createRecipe = async (req, res) => {
    try {
        const recipe = new Recipe(req.body);
        if (req.file) {
            recipe.imgUrl = req.file.path;
            recipe.imgId = req.file.filename;
        }
        const saved = await recipe.save();
        return res.status(201).json(saved);
    } catch (err) {
        if (req.file?.filename) await deleteImgCloudinary(req.file.filename);
        return res.status(400).json({ error: "Error creando la receta", detalles: err.message });
    }
};

// PUT /api/recipes/:id — solo admin
const updateRecipe = async (req, res) => {
    try {
        const prev = await Recipe.findById(req.params.id);
        if (!prev) return res.status(404).json({ error: "Receta no encontrada" });

        const updates = { ...req.body };
        let newImgId = null;

        if (req.file) {
            updates.imgUrl = req.file.path;
            updates.imgId = req.file.filename;
            newImgId = req.file.filename;
        }

        const updated = await Recipe.findByIdAndUpdate(req.params.id, updates, {
            new: true,
            runValidators: true,
        });

        if (newImgId && prev.imgId) await deleteImgCloudinary(prev.imgId);

        return res.status(200).json(updated);
    } catch (err) {
        if (req.file?.filename) await deleteImgCloudinary(req.file.filename);
        return res.status(400).json({ error: "Error actualizando la receta", detalles: err.message });
    }
};

// DELETE /api/recipes/:id — solo admin
const deleteRecipe = async (req, res) => {
    try {
        const deleted = await Recipe.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ error: "Receta no encontrada" });
        if (deleted.imgId) await deleteImgCloudinary(deleted.imgId);
        return res.status(200).json({ mensaje: "Receta eliminada correctamente" });
    } catch (err) {
        return res.status(400).json({ error: "Error eliminando la receta", detalles: err.message });
    }
};

module.exports = { getRecipes, getRecipeById, createRecipe, updateRecipe, deleteRecipe };