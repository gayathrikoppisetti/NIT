const express = require("express");
const { getRegistrationData, updateRegistrationData } = require("../controllers/registrationController.js");
// const { adminAuth } = require("../middleware/authMiddleware.js"); // optional

const router = express.Router();

// ✅ Public route to fetch registration data
router.get("/", getRegistrationData);

// ✅ Admin-only route to update registration data
router.put("/", /* adminAuth, */ updateRegistrationData);

module.exports = router;
