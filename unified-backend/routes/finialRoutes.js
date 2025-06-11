const express = require("express");
const router = express.Router();
const { createFinial, getAllFinials, deleteFinial, bulkDeleteFinials, updateFinial } = require("../controllers/finialController");

router.post("/", createFinial);
router.get("/", getAllFinials);
router.delete("/:id", deleteFinial);
router.delete("/", bulkDeleteFinials);
router.put("/:id", updateFinial);

module.exports = router;