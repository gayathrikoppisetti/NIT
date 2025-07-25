const mongoose = require("mongoose");

const SpeakerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    bio: {
      type: String,
      required: true,
      trim: true,
    },
    blog: {
      type: String,
      trim: true,
      default: "",
    },
    blogVisible: {
      type: Boolean,
      default: true,
    },

    // ✅ Always sent by frontend (either uploaded or default)
    imageUrl: {
      type: String,
      required: true, // frontend must always provide something
    },
    imagePublicId: {
      type: String,
      default: null, // only if uploaded to Cloudinary
    },

    order: {
      type: Number,
      unique: true,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Speaker", SpeakerSchema);
