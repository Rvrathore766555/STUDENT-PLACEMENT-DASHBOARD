const express = require('express');
const router = express.Router();
const { getAllInternships, createInternship, updateInternship, deleteInternship } = require('../controllers/internshipController');
const multer = require('multer');
const path = require('path');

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
router.post('/', upload.single('resume'), createInternship);
router.put('/:id', upload.single('resume'), updateInternship); // Added Multer middleware
router.delete('/:id', deleteInternship);

module.exports = router;