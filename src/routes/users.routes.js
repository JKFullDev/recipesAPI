const express = require("express");
const {
    registerUser,
    loginUser,
    deleteUser,
    changeUserRole,
    addRecipeToUser,
    getUserById,
} = require("../controllers/users.controllers");
const { isAuth } = require("../middlewares/auth.middleware");
const { upload } = require("../middlewares/file.middleware");

const router = express.Router();

router.post("/register", upload.single("img"), registerUser);
router.post("/login", loginUser);
router.get("/:id", isAuth(), getUserById);
router.delete("/:id", isAuth(), deleteUser);
router.patch("/:id/role", isAuth(["admin"]), changeUserRole);
router.post("/:id/recipes", isAuth(), addRecipeToUser);

module.exports = router;