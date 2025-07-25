const express = require("express");
const multer = require("multer");
const cloudinary = require("../utils/cloudinary");
const PaperSection = require("../models/PaperSection");

const router = express.Router();

// ✅ Multer memory storage for Cloudinary
const storage = multer.memoryStorage();
const upload = multer({ storage });

/* =====================================================
   🔹 SECTIONS CRUD
===================================================== */

/** ✅ GET all paper sections (sorted by order) */
router.get("/", async (req, res) => {
  try {
    const sections = await PaperSection.find().sort({ order: 1 });
    res.json(sections);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch Paper sections", details: err.message });
  }
});

/** ✅ CREATE new paper section */
router.post("/", async (req, res) => {
  try {
    const { title, subtitle, order } = req.body;

    const newSection = new PaperSection({
      title,
      subtitle,
      order: order || 0,
      paragraphs: []
    });

    await newSection.save();
    res.status(201).json(newSection);
  } catch (err) {
    res.status(500).json({ error: "Failed to create Paper section", details: err.message });
  }
});

/** ✅ UPDATE section title/subtitle/order */
router.put("/:sectionId", async (req, res) => {
  try {
    const section = await PaperSection.findById(req.params.sectionId);
    if (!section) return res.status(404).json({ error: "Section not found" });

    if (req.body.title !== undefined) section.title = req.body.title;
    if (req.body.subtitle !== undefined) section.subtitle = req.body.subtitle;
    if (req.body.order !== undefined) section.order = req.body.order;

    await section.save();
    res.json(section);
  } catch (err) {
    res.status(500).json({ error: "Failed to update Paper section", details: err.message });
  }
});

/** ✅ DELETE entire section */
router.delete("/:sectionId", async (req, res) => {
  try {
    const section = await PaperSection.findById(req.params.sectionId);
    if (!section) return res.status(404).json({ error: "Section not found" });

    // ✅ Delete all Cloudinary images used in paragraphs
    for (const para of section.paragraphs) {
      if (para.imagePublicId) {
        await cloudinary.uploader.destroy(para.imagePublicId);
      }
    }

    await section.deleteOne();
    res.json({ message: "Section deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete Paper section", details: err.message });
  }
});

/* =====================================================
   🔹 PARAGRAPH MANAGEMENT
===================================================== */

/** ✅ ADD a paragraph with optional image */
router.post("/:sectionId/paragraphs", upload.single("image"), async (req, res) => {
  try {
    const section = await PaperSection.findById(req.params.sectionId);
    if (!section) return res.status(404).json({ error: "Section not found" });

    let imageUrl = null;
    let imagePublicId = null;

    if (req.file) {
      const stream = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          { folder: "paper/paragraphs" },
          (error, result) => (error ? reject(error) : resolve(result))
        ).end(req.file.buffer);
      });

      imageUrl = stream.secure_url;
      imagePublicId = stream.public_id;
    }

    // Parse bullets if sent as JSON string
    let bullets = [];
    if (req.body.bullets) {
      try {
        bullets = typeof req.body.bullets === 'string' ? JSON.parse(req.body.bullets) : req.body.bullets;
      } catch (e) {
        bullets = Array.isArray(req.body.bullets) ? req.body.bullets : [req.body.bullets];
      }
    }

    const newParagraph = {
      order: req.body.order || 0,
      text: req.body.text,
      bullets: bullets,
      buttonText: req.body.buttonText, // Changed from buttons array to individual fields
      buttonLink: req.body.buttonLink, // Changed from buttons array to individual fields
      imageUrl,
      imagePublicId
    };

    section.paragraphs.push(newParagraph);
    await section.save();

    res.status(201).json(section);
  } catch (err) {
    res.status(500).json({ error: "Failed to add paragraph", details: err.message });
  }
});

/** ✅ UPDATE a paragraph (text, bullets, buttonText, buttonLink, image) */
router.put("/:sectionId/paragraphs/:paragraphId", upload.single("image"), async (req, res) => {
  try {
    const section = await PaperSection.findById(req.params.sectionId);
    if (!section) return res.status(404).json({ error: "Section not found" });

    const paragraph = section.paragraphs.id(req.params.paragraphId);
    if (!paragraph) return res.status(404).json({ error: "Paragraph not found" });

    // ✅ Update fields
    if (req.body.text !== undefined) paragraph.text = req.body.text;
    if (req.body.order !== undefined) paragraph.order = req.body.order;
    if (req.body.buttonText !== undefined) paragraph.buttonText = req.body.buttonText;
    if (req.body.buttonLink !== undefined) paragraph.buttonLink = req.body.buttonLink;
    
    // Handle bullets update
    if (req.body.bullets !== undefined) {
      try {
        paragraph.bullets = typeof req.body.bullets === 'string' ? JSON.parse(req.body.bullets) : req.body.bullets;
      } catch (e) {
        paragraph.bullets = Array.isArray(req.body.bullets) ? req.body.bullets : [req.body.bullets];
      }
    }

    // ✅ Replace image if a new one is uploaded
    if (req.file) {
      // Delete old image if exists
      if (paragraph.imagePublicId) {
        await cloudinary.uploader.destroy(paragraph.imagePublicId);
      }

      const stream = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          { folder: "paper/paragraphs" },
          (error, result) => (error ? reject(error) : resolve(result))
        ).end(req.file.buffer);
      });

      paragraph.imageUrl = stream.secure_url;
      paragraph.imagePublicId = stream.public_id;
    }

    await section.save();
    res.json(section);
  } catch (err) {
    res.status(500).json({ error: "Failed to update paragraph", details: err.message });
  }
});

/** ✅ DELETE a paragraph */
router.delete("/:sectionId/paragraphs/:paragraphId", async (req, res) => {
  try {
    const section = await PaperSection.findById(req.params.sectionId);
    if (!section) return res.status(404).json({ error: "Section not found" });

    const paragraph = section.paragraphs.id(req.params.paragraphId);
    if (!paragraph) return res.status(404).json({ error: "Paragraph not found" });

    // Delete image from Cloudinary if exists
    if (paragraph.imagePublicId) {
      await cloudinary.uploader.destroy(paragraph.imagePublicId);
    }

    // Remove paragraph
    paragraph.deleteOne();

    await section.save();
    res.json({ message: "Paragraph deleted successfully", section });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete paragraph", details: err.message });
  }
});

module.exports = router;