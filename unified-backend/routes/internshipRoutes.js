import express from 'express';
import multer from 'multer';
import {
  getAllInternships,
  getInternshipById,
  createInternship,
  updateInternship,
  deleteInternship
} from '../controllers/internshipController.js';

const router = express.Router();

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});
const upload = multer({ storage });

router.get('/', getAllInternships);
router.get('/:id', getInternshipById);
router.post('/', upload.single('resume'), createInternship);
router.put('/:id', upload.single('resume'), updateInternship);
router.patch('/:id', upload.single('resume'), updateInternship);
router.delete('/:id', deleteInternship);

export default router;
