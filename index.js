require("dotenv").config();
const express = require("express");
const { connectDB } = require("./src/config/db");

const userRoutes = require("./src/routes/users.routes");
const recipeRoutes = require("./src/routes/recipes.routes");

const app = express();

app.use(express.json());

connectDB();

app.use("/api/users", userRoutes);
app.use("/api/recipes", recipeRoutes);

app.use((req, res) => {
    res.status(404).json({ error: "Ruta no encontrada" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});