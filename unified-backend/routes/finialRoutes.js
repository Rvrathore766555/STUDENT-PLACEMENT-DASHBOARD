import express from "express";
import {
  createFinial,
  getAllFinials,
  getFinialById,
  deleteFinial,
  bulkDeleteFinials,
  updateFinial,
  patchFinial,
} from "../controllers/finialController.js";

const router = express.Router();

router.post("/", createFinial);
router.get("/", getAllFinials);
router.get("/:id", getFinialById);
router.delete("/:id", deleteFinial);
router.delete("/", bulkDeleteFinials);
router.put("/:id", updateFinial);
router.patch("/:id", patchFinial);

export default router;
