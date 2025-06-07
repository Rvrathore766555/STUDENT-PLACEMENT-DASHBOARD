const express = require('express');
const router = express.Router();
const { getAllInternships, createInternship, updateInternship, deleteInternship } = require('../controllers/internshipController');

router.get('/', getAllInternships);
router.post('/', createInternship);
router.put('/:id', updateInternship);
router.delete('/:id', deleteInternship);

module.exports = router;