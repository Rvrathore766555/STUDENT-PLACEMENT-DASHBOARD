const express = require("express");
const router = express.Router();
const { createFinial, getAllFinials, getFinialById, deleteFinial, bulkDeleteFinials, updateFinial, patchFinial } = require("../controllers/finialController");

router.post("/", createFinial);
router.get("/", getAllFinials);
router.get("/:id", getFinialById);
router.delete("/:id", deleteFinial);
router.delete("/", bulkDeleteFinials);
router.put("/:id", updateFinial);
router.patch("/:id", patchFinial);

module.exports = router;