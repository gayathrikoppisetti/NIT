const mongoose = require("mongoose");

const HeroSectionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    subtitle: {
      type: String,
      required: true,
      trim: true,
    },

    // ✅ Background image
    backgroundImageUrl: { type: String, default: "" },
    backgroundImagePublicId: { type: String, default: "" },

    // ✅ Hero image (right side)
    heroImageUrl: { type: String, default: "" },
    heroImagePublicId: { type: String, default: "" },

    // ✅ Primary Button (normal link)
    primaryButton: {
      text: { type: String, default: "Submit Paper" },
      link: { type: String, default: "" },
    },

    // ✅ Secondary Button (PDF Upload or link)
    secondaryButton: {
      text: { type: String, default: "Conference Brochure" },
      pdfUrl: { type: String, default: "" },        // Cloudinary PDF URL
      pdfPublicId: { type: String, default: "" },   // Cloudinary public ID
      pdfOriginalName: { type: String, default: "" } // ✅ Store original filename
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("HeroSection", HeroSectionSchema);
