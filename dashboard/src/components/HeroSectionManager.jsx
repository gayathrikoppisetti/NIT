import React, { useState, useEffect } from "react";
import api from "../services/api";

const HeroSectionManager = () => {
  const [hero, setHero] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    primaryButtonText: "",
    primaryButtonLink: "",
    secondaryButtonText: "",
    backgroundImage: null,
    heroImage: null,
  });

  const [preview, setPreview] = useState({
    backgroundImage: null,
    heroImage: null,
  });

  const [alert, setAlert] = useState({ show: false, message: "", type: "success" });
  const [loading, setLoading] = useState(false);

  // ✅ Brochure PDF always served from /public
  const PDF_URL = "/brochure.pdf";

  /** ✅ Show temporary alerts */
  const showMsg = (msg, type = "success") => {
    setAlert({ show: true, message: msg, type });
    setTimeout(() => setAlert({ show: false, message: "", type: "" }), 3000);
  };

  /** ✅ Fetch Hero Section Data */
  const fetchHero = async () => {
    try {
      const res = await api.get("/hero");
      const heroData = res.data;
      setHero(heroData);

      setFormData({
        title: heroData.title || "",
        subtitle: heroData.subtitle || "",
        primaryButtonText: heroData.primaryButton?.text || "",
        primaryButtonLink: heroData.primaryButton?.link || "",
        secondaryButtonText: heroData.secondaryButton?.text || "",
        backgroundImage: null,
        heroImage: null,
      });

      setPreview({
        backgroundImage: heroData.backgroundImageUrl || null,
        heroImage: heroData.heroImageUrl || null,
      });
    } catch (err) {
      console.error(err);
      showMsg("❌ Failed to fetch Hero Section", "danger");
    }
  };

  useEffect(() => {
    fetchHero();
  }, []);

  /** ✅ Handle Text Input */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /** ✅ Handle Image File Selection */
  const handleFileChange = (e) => {
    const { name, files } = e.target;
    const file = files[0];
    setFormData({ ...formData, [name]: file });

    if (file) {
      const previewURL = URL.createObjectURL(file);
      setPreview({ ...preview, [name]: previewURL });
    }
  };

  /** ✅ Submit Updates (only text + images now) */
  const updateHero = async () => {
    setLoading(true);
    const data = new FormData();
    data.append("title", formData.title);
    data.append("subtitle", formData.subtitle);
    data.append("primaryButtonText", formData.primaryButtonText);
    data.append("primaryButtonLink", formData.primaryButtonLink);
    data.append("secondaryButtonText", formData.secondaryButtonText);

    if (formData.backgroundImage) data.append("backgroundImage", formData.backgroundImage);
    if (formData.heroImage) data.append("heroImage", formData.heroImage);

    try {
      const res = await api.put("/hero", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setHero(res.data);
      showMsg("✅ Hero Section updated successfully");
      fetchHero(); // refresh with new data
    } catch (err) {
      console.error(err);
      showMsg("❌ Failed to update Hero Section", "danger");
    } finally {
      setLoading(false);
    }
  };

  /** ✅ View brochure directly (opens in browser) */
  const handleViewPDF = () => {
    window.open(PDF_URL, "_blank");
  };

  /** ✅ Download brochure with correct filename */
  const handleDownloadPDF = () => {
    const link = document.createElement("a");
    link.href = PDF_URL;
    link.download = "conference-brochure.pdf"; // ✅ custom filename
    link.click();
  };

  if (!hero) return <div className="p-3 text-center">Loading...</div>;

  return (
    <div className="container py-4">
      <h2 className="mb-4 text-center">⚙️ Manage Hero Section</h2>

      {/* ✅ Alert */}
      {alert.show && (
        <div className={`alert alert-${alert.type} text-center`} role="alert">
          {alert.message}
        </div>
      )}

      {/* ✅ Hero Section Form */}
      <div className="card shadow p-4">
        <h5 className="mb-3">📝 Hero Section Texts</h5>

        <label className="form-label">Title</label>
        <input
          type="text"
          name="title"
          className="form-control mb-3"
          value={formData.title}
          onChange={handleChange}
        />

        <label className="form-label">Subtitle</label>
        <textarea
          name="subtitle"
          className="form-control mb-3"
          rows="3"
          value={formData.subtitle}
          onChange={handleChange}
        />

        {/* ✅ Buttons */}
        <div className="row">
          <div className="col-md-6">
            <label className="form-label">Primary Button Text</label>
            <input
              type="text"
              name="primaryButtonText"
              className="form-control mb-3"
              value={formData.primaryButtonText}
              onChange={handleChange}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Primary Button Link</label>
            <input
              type="text"
              name="primaryButtonLink"
              className="form-control mb-3"
              value={formData.primaryButtonLink}
              onChange={handleChange}
            />
          </div>
        </div>

        <label className="form-label">Secondary Button Text</label>
        <input
          type="text"
          name="secondaryButtonText"
          className="form-control mb-4"
          value={formData.secondaryButtonText}
          onChange={handleChange}
        />

        {/* ✅ Image Uploads */}
        <h5 className="mb-3 mt-4">🖼 Hero Images</h5>
        <div className="row">
          {/* Background Image */}
          <div className="col-md-6">
            <label className="form-label">Background Image</label>
            <input
              type="file"
              name="backgroundImage"
              accept="image/*"
              className="form-control mb-2"
              onChange={handleFileChange}
            />
            {preview.backgroundImage && (
              <img
                src={preview.backgroundImage}
                alt="Background Preview"
                className="img-fluid rounded mt-2 shadow"
              />
            )}
          </div>

          {/* Hero Image */}
          <div className="col-md-6">
            <label className="form-label">Hero Image</label>
            <input
              type="file"
              name="heroImage"
              accept="image/*"
              className="form-control mb-2"
              onChange={handleFileChange}
            />
            {preview.heroImage && (
              <img
                src={preview.heroImage}
                alt="Hero Preview"
                className="img-fluid rounded mt-2 shadow"
              />
            )}
          </div>
        </div>

        {/* ✅ Static PDF Section */}
        <h5 className="mt-4 mb-2">📄 Brochure PDF (from public folder)</h5>
        <div>
          <button
            onClick={handleViewPDF}
            className="btn btn-outline-primary btn-sm me-2"
          >
            👀 View Online
          </button>
          <button
            onClick={handleDownloadPDF}
            className="btn btn-success btn-sm"
          >
            📥 Download Brochure
          </button>
          <p className="text-muted small mt-2">
            To update, replace <code>public/brochure.pdf</code> file.
          </p>
        </div>

        {/* ✅ Save Button */}
        <div className="text-center">
          <button
            className="btn btn-primary mt-4 px-4"
            onClick={updateHero}
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default HeroSectionManager;
