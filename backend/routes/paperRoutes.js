const express = require("express");
const router = express.Router();
const paperController = require("../controllers/paperController");

// GET all sections
router.get("/", paperController.getAllSections);

// GET single section
router.get("/:id", paperController.getSectionById);

// CREATE section
router.post("/", paperController.createSection);

// UPDATE section
router.put("/:id", paperController.updateSection);

// DELETE section
router.delete("/:id", paperController.deleteSection);

module.exports = router;
