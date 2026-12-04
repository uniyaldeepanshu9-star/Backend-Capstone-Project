import multer from 'multer';
export const uploadResume = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      const err = new Error('Only PDF resumes are allowed');
      err.status = 400;
      return cb(err);
    }
    cb(null, true);
  }
});
