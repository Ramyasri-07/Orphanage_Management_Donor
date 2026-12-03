const multer = require("multer");

module.exports = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = new Set([
            "image/jpeg",
            "image/png",
            "image/webp"
        ]);

        if (!allowedTypes.has(file.mimetype)) {
            return cb(new Error("Only JPG, PNG, and WebP images are allowed."));
        }

        return cb(null, true);
    }
});
