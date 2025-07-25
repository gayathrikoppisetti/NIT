const RegistrationModel = require("../models/RegistrationModel");

// ✅ Fetch registration data
const getRegistrationData = async (req, res) => {
  try {
    const data = await RegistrationModel.findOne(); // assuming only one document
    res.json(data || {}); 
  } catch (err) {
    console.error("❌ Failed to fetch registration data", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Update registration data (admin only)
const updateRegistrationData = async (req, res) => {
  try {
    const update = req.body;

    // Update the single document (or create if it doesn't exist)
    const data = await RegistrationModel.findOneAndUpdate({}, update, {
      new: true,
      upsert: true,
    });

    res.json({ message: "✅ Registration data updated", data });
  } catch (err) {
    console.error("❌ Failed to update registration data", err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getRegistrationData, updateRegistrationData };
