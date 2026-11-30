const multer = require('multer');
const path = require('path');
const fs = require('fs');
const env = require('../config/env');

// Ensure upload directory exists
if (!fs.existsSync(env.UPLOAD_DIR)) {
  fs.mkdirSync(env.UPLOAD_DIR, { recursive: true });
}

// Disk storage strategy with unique filename
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, env.UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const uniqueSuffix = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    cb(null, `crop_${uniqueSuffix}${ext}`);
  }
});

// File filter for safe agricultural image formats
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'application/octet-stream'];
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];

  const ext = path.extname(file.originalname).toLowerCase();
  const isExtValid = allowedExtensions.includes(ext);
  const isMimeValid = allowedMimeTypes.includes(file.mimetype);

  if (isExtValid && isMimeValid) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid image type. Only JPEG, PNG, and WebP images up to ${env.MAX_FILE_SIZE_BYTES / (1024 * 1024)}MB are accepted.`), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: env.MAX_FILE_SIZE_BYTES // 5 MB
  },
  fileFilter: fileFilter
});

module.exports = upload;
