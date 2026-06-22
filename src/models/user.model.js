const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, trim: true },
        password: {
            type: String,
            required: true,
            trim: true,
            minlength: [8, "La contraseña debe tener al menos 8 caracteres"],
        },
        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user",
        },
        imgUrl: { type: String, trim: true },
        imgId: { type: String, trim: true },
        recipes: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Recipe",
            },
        ],
    },
    { timestamps: true, versionKey: false }
);

userSchema.pre("save", function () {
    if (this.isModified("password")) {
        this.password = bcrypt.hashSync(this.password, 10);
    }
});

const User = mongoose.model("User", userSchema);

module.exports = User;