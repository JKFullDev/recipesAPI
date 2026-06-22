const express = require("express");
const {
    getRecipes,
    getRecipeById,
    createRecipe,
    updateRecipe,
    deleteRecipe,
} = require("../controllers/recipes.controllers");
const { isAuth } = require("../middlewares/auth.middleware");
const { upload } = require("../middlewares/file.middleware");

const router = express.Router();

router.get("/", getRecipes);
router.get("/:id", getRecipeById);
router.post("/", isAuth(["admin"]), upload.single("img"), createRecipe);
router.put("/:id", isAuth(["admin"]), upload.single("img"), updateRecipe);
router.delete("/:id", isAuth(["admin"]), deleteRecipe);

module.exports = router;