const { cloudinary } = require("../config/cloudinary");

const deleteImgCloudinary = async (publicId) => {
    if (!publicId) return;
    try {
        await cloudinary.uploader.destroy(publicId);
    } catch (error) {
        console.warn("No se pudo eliminar imagen de Cloudinary:", error.message);
    }
};

module.exports = { deleteImgCloudinary };