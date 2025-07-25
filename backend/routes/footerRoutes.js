const express = require("express");
const multer = require("multer");
const {
  getFooter,
  createFooter,
  updateFooter,
  deleteFooter
} = require("../controllers/footerController");

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

// ✅ GET Footer
router.get("/", getFooter);

// ✅ CREATE Footer (only once)
router.post("/", createFooter);

// ✅ UPDATE Footer (text + logo)
router.put("/", upload.single("logoImage"), updateFooter);

// ✅ DELETE Footer
router.delete("/", deleteFooter);

module.exports = router;
