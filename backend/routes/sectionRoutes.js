const express = require("express");
const router = express.Router();
const multer = require("multer");

// ✅ Multer for image uploads
const upload = multer({ dest: "uploads/" });

// ✅ Import Mongoose Model
const Section = require("../models/Section");

// ✅ Import Controllers
const {
  getSectionsByPage,
  createSection,
  updateSection,
  deleteSection,
  addParagraph,
  updateParagraph,
  deleteParagraph,
  reorderSections,
  uploadParagraphImage
} = require("../controllers/sectionController");

/* -----------------------------
    SECTIONS CRUD ROUTES
--------------------------------*/

// ✅ Get sections for a specific page
router.get("/page/:page", getSectionsByPage);

// ✅ Create a new section
router.post("/", createSection);

// ✅ Update a section by ID
router.put("/:id", updateSection);

// ✅ Delete a section by ID
router.delete("/:id", deleteSection);

/* -----------------------------
    PARAGRAPH ROUTES
--------------------------------*/

// ✅ Add a new paragraph (with optional image)
router.post(
  "/:sectionId/paragraphs",
  upload.single("image"),
  addParagraph
);

// ✅ Update a paragraph by index (with optional image)
router.put(
  "/:sectionId/paragraphs/:paragraphIndex",
  upload.single("image"),
  updateParagraph
);

// ✅ Delete a paragraph by index
router.delete(
  "/:sectionId/paragraphs/:paragraphIndex",
  deleteParagraph
);

// ✅ Upload only an image (used by React Admin)
router.post(
  "/upload-image",
  upload.single("image"),
  uploadParagraphImage
);

/* -----------------------------
    REORDER ROUTE
--------------------------------*/

// ✅ Bulk reorder sections
router.patch("/reorder", reorderSections);

/* -----------------------------
    NEW: GET ALL SECTIONS GROUPED BY PAGE
--------------------------------*/
router.get("/pages", async (req, res) => {
  try {
    const sections = await Section.find(); // fetch all sections
    const grouped = sections.reduce((acc, sec) => {
      if (!acc[sec.page]) acc[sec.page] = [];
      acc[sec.page].push(sec);
      return acc;
    }, {});

    res.json(grouped);
  } catch (err) {
    console.error("❌ Error fetching all pages:", err);
    res.status(500).json({ message: "Error fetching all pages" });
  }
});

module.exports = router;
