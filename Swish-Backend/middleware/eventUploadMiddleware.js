import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 2 },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === "cover" && ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) return cb(null, true);
    if (file.fieldname === "rulebook" && file.mimetype === "application/pdf") return cb(null, true);
    return cb(new Error(file.fieldname === "rulebook" ? "Rulebook must be a PDF file (maximum 10 MB)." : "Cover must be a JPG, PNG or WEBP image."));
  },
}).fields([{ name: "cover", maxCount: 1 }, { name: "rulebook", maxCount: 1 }]);

// Return upload/size/type errors as readable JSON instead of Express's generic 500 page.
export default function eventUploadMiddleware(req, res, next) {
  upload(req, res, (error) => {
    if (!error) return next();
    const status = error instanceof multer.MulterError ? 400 : 415;
    return res.status(status).json({ message: error.code === "LIMIT_FILE_SIZE" ? "Each event attachment must be 10 MB or smaller." : error.message || "Event attachment upload failed." });
  });
}
