const express = require("express");
const router = express.Router();
const {
    getAllPerformances,
    createPerformance,
    updatePerformance,
    patchPerformance,
    deletePerformance,
    getPerformanceById, // Added new controller function
} = require("../controllers/performanceController");

// Define routes for /api/performance
router.get('/', getAllPerformances); // GET /api/performance
router.get('/:id', getPerformanceById); // GET /api/performance/:id
router.post('/', createPerformance); // POST /api/performance
router.put('/:id', updatePerformance); // PUT /api/performance/:id
router.patch('/:id', patchPerformance); // PATCH /api/performance/:id
router.delete('/:id', deletePerformance); // DELETE /api/performance/:id

module.exports = router;