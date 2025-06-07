const express = require('express');
const router = express.Router();
const { getAllInternships, createInternship } = require('../controllers/internshipController');

router.get('/', getAllInternships);
router.post('/', createInternship);

module.exports = router;