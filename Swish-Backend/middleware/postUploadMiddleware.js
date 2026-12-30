import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 15 },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === "images" && ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) return cb(null, true);
    if (file.fieldname === "documents" && ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.mimetype)) return cb(null, true);
    return cb(new Error(file.fieldname === "documents" ? "Only PDF, DOC and DOCX documents are supported (maximum 10 MB each)." : "Only JPG, PNG and WEBP images are allowed."));
  },
}).fields([{ name: "images", maxCount: 10 }, { name: "documents", maxCount: 5 }]);

export default function postUploadMiddleware(req, res, next) {
  upload(req, res, (error) => {
    if (!error) return next();
    const status = error instanceof multer.MulterError ? 400 : 415;
    return res.status(status).json({ message: error.code === "LIMIT_FILE_SIZE" ? "Each attachment must be 10 MB or smaller." : error.message || "Post attachment upload failed." });
  });
}
