const mongoose = require("mongoose");

const recipeSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        description: { type: String, required: true, trim: true },
        ingredients: [{ type: String, trim: true }],
        category: {
            type: String,
            enum: ["Entrante", "Principal", "Postre", "Bebida", "Snack"],
            required: true,
        },
        duration: { type: Number, required: true },
        imgUrl: { type: String, trim: true },
        imgId: { type: String, trim: true },
    },
    { timestamps: true, versionKey: false }
);

const Recipe = mongoose.model("Recipe", recipeSchema);

module.exports = Recipe;