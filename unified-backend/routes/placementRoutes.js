import express from 'express';
import {
    getAllPlacements,
    getPlacementById,
    createPlacement,
    updatePlacement,
    patchPlacement,
    deletePlacement,
    bulkDeletePlacements
} from '../controllers/placementController.js';

const router = express.Router();

router.get('/', getAllPlacements);
router.get('/:id', getPlacementById);
router.post('/', createPlacement);
router.put('/:id', updatePlacement);
router.patch('/:id', patchPlacement);
router.delete('/:id', deletePlacement);
router.delete('/', bulkDeletePlacements);

export default router;
