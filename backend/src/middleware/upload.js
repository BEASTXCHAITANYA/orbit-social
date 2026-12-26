import multer from 'multer';

// Held in memory because the bytes go straight into MongoDB. Render's disk is
// wiped on every deploy, so files saved there would disappear.
export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
}).single('image');
