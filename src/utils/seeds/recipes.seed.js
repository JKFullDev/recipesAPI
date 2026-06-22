require("dotenv").config({ path: require("path").resolve(__dirname, "../../../.env") });
const mongoose = require("mongoose");
const Recipe = require("../../models/recipe.model");
const recipes = require("../../data/recipes");

mongoose
    .connect(process.env.DB_URL)
    .then(async () => {
        const existing = await Recipe.find();
        if (existing.length) {
            await Recipe.collection.drop();
            console.log("🗑️ Colección de recetas borrada");
        }
    })
    .catch((err) => console.log("Error borrando datos:", err))
    .then(async () => {
        await Recipe.insertMany(recipes);
        console.log("✅ Recetas insertadas correctamente");
    })
    .catch((err) => console.log("Error insertando datos:", err))
    .finally(() => mongoose.disconnect());