import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Form,
  Button,
  Card,
  Modal
} from "react-bootstrap";
import axios from "axios";

const defaultFooter = {
  logo: {
    textPrimary: "",
    textSecondary: "",
    url: ""
  },
  description: "",
  socialLinks: {
    facebook: "",
    twitter: "",
    linkedin: "",
    instagram: ""
  },
  contactEmail: "",
  copyright: ""
};

const FooterManager = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [footerData, setFooterData] = useState(defaultFooter);
  const [logoFile, setLogoFile] = useState(null);

  const fetchFooterData = async () => {
    try {
      const res = await axios.get("/api/footer");
      setFooterData(res.data || defaultFooter);
    } catch (err) {
      console.error("Failed to load footer", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchFooterData();
  }, []);

  const handleChange = (path, value) => {
    setFooterData((prev) => {
      const newData = { ...prev };
      const keys = path.split(".");
      let temp = newData;
      while (keys.length > 1) {
        const k = keys.shift();
        temp[k] = temp[k] || {};
        temp = temp[k];
      }
      temp[keys[0]] = value;
      return newData;
    });
  };

  const saveFooter = async () => {
    setSaving(true);
    try {
      const formData = new FormData();

      formData.append("description", footerData.description);
      formData.append("copyright", footerData.copyright);
      formData.append("contactEmail", footerData.contactEmail);
      formData.append("textPrimary", footerData.logo.textPrimary);
      formData.append("textSecondary", footerData.logo.textSecondary);
      formData.append("facebook", footerData.socialLinks.facebook);
      formData.append("twitter", footerData.socialLinks.twitter);
      formData.append("linkedin", footerData.socialLinks.linkedin);
      formData.append("instagram", footerData.socialLinks.instagram);

      if (logoFile) {
        formData.append("logoImage", logoFile);
      }

      const res = await axios.put("/api/footer", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setFooterData(res.data.data);
      setShowModal(true);
    } catch (err) {
      console.error("Failed to save footer", err);
      alert("Failed to update footer!");
    }
    setSaving(false);
  };

  if (loading) return <p className="text-center mt-5">Loading footer...</p>;

  return (
    <>
      <Container className="py-4">
        <h2 className="mb-4">Admin: Edit Footer</h2>
        <Card className="p-4 shadow-sm">
          {/* Logo + Text */}
          <h5>Logo & Text</h5>
          <Form.Group className="mb-3">
            <Form.Label>Primary Text</Form.Label>
            <Form.Control
              type="text"
              value={footerData.logo.textPrimary}
              onChange={(e) => handleChange("logo.textPrimary", e.target.value)}
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Secondary Text</Form.Label>
            <Form.Control
              type="text"
              value={footerData.logo.textSecondary}
              onChange={(e) =>
                handleChange("logo.textSecondary", e.target.value)
              }
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Upload Logo</Form.Label>
            <Form.Control
              type="file"
              onChange={(e) => setLogoFile(e.target.files[0])}
            />
            {footerData.logo.url && (
              <div className="mt-2">
                <img
                  src={footerData.logo.url}
                  alt="Current Logo"
                  style={{ maxHeight: "80px" }}
                />
              </div>
            )}
          </Form.Group>

          {/* Description */}
          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={footerData.description}
              onChange={(e) => handleChange("description", e.target.value)}
            />
          </Form.Group>

          {/* Contact Email */}
          <Form.Group className="mb-3">
            <Form.Label>Contact Email</Form.Label>
            <Form.Control
              type="email"
              value={footerData.contactEmail}
              onChange={(e) => handleChange("contactEmail", e.target.value)}
            />
          </Form.Group>

          {/* Social Links */}
          <h5 className="mt-4">Social Media Links</h5>
          {Object.keys(footerData.socialLinks).map((platform) => (
            <Form.Group className="mb-2" key={platform}>
              <Form.Label>{platform.toUpperCase()} URL</Form.Label>
              <Form.Control
                type="text"
                value={footerData.socialLinks[platform] || ""}
                onChange={(e) =>
                  handleChange(`socialLinks.${platform}`, e.target.value)
                }
              />
            </Form.Group>
          ))}

          {/* Copyright */}
          <Form.Group className="mb-3 mt-4">
            <Form.Label>Copyright Text</Form.Label>
            <Form.Control
              type="text"
              value={footerData.copyright}
              onChange={(e) => handleChange("copyright", e.target.value)}
            />
          </Form.Group>

          {/* Save Button */}
          <div className="mt-4 text-end">
            <Button variant="primary" onClick={saveFooter} disabled={saving}>
              {saving ? "Saving..." : "Save Footer"}
            </Button>
          </div>
        </Card>
      </Container>

      {/* Success Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Footer Updated</Modal.Title>
        </Modal.Header>
        <Modal.Body>The footer data has been successfully updated.</Modal.Body>
        <Modal.Footer>
          <Button variant="success" onClick={() => setShowModal(false)}>
            OK
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default FooterManager;
