import React, { useEffect, useState } from "react";
import { Button, Card, Modal, Form, Table } from "react-bootstrap";
import api from "../services/api";

const defaultParagraph = {
  text: "",
  bullets: [],
  links: [],
  buttons: [],
  imageUrl: "",
  imageFile: null,
};

const defaultLink = { label: "", url: "" };
const defaultButton = { label: "", url: "" };

const AboutSectionManager = () => {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingSection, setEditingSection] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    order: 1,
    paragraphs: [],
  });

  // For link/button modal
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showButtonModal, setShowButtonModal] = useState(false);
  const [currentParagraphIndex, setCurrentParagraphIndex] = useState(null);
  const [editingLinkIndex, setEditingLinkIndex] = useState(null);
  const [editingButtonIndex, setEditingButtonIndex] = useState(null);
  const [linkForm, setLinkForm] = useState(defaultLink);
  const [buttonForm, setButtonForm] = useState(defaultButton);

  const fetchSections = async () => {
    setLoading(true);
    const res = await api.get("/about");
    setSections(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchSections();
  }, []);

  const handleAdd = () => {
    setEditingSection(null);
    setFormData({
      title: "",
      subtitle: "",
      order: sections.length + 1,
      paragraphs: [],
    });
    setShowModal(true);
  };

  const handleEdit = (section) => {
    setEditingSection(section);
    setFormData(section);
    setShowModal(true);
  };

  const saveSection = async () => {
    const payload = {
      ...formData,
      paragraphs: formData.paragraphs.map((p) => {
        if (p.imageFile) return { ...p, imageFile: p.imageFile };
        return p;
      }),
    };

    if (editingSection) {
      await api.patch(`/about/${editingSection._id}`, payload);
    } else {
      await api.post("/about", payload);
    }

    setShowModal(false);
    fetchSections();
  };

  const deleteSection = async (id) => {
    if (window.confirm("Delete this about section?")) {
      await api.delete(`/about/${id}`);
      fetchSections();
    }
  };

  // ✅ Paragraph management
  const addParagraph = () => {
    setFormData((prev) => ({
      ...prev,
      paragraphs: [...prev.paragraphs, { ...defaultParagraph }],
    }));
  };

  const updateParagraph = (index, updatedData) => {
    const updatedParagraphs = [...formData.paragraphs];
    updatedParagraphs[index] = { ...updatedParagraphs[index], ...updatedData };
    setFormData((prev) => ({ ...prev, paragraphs: updatedParagraphs }));
  };

  const deleteParagraph = (index) => {
    setFormData((prev) => ({
      ...prev,
      paragraphs: prev.paragraphs.filter((_, i) => i !== index),
    }));
  };

  // ✅ Handle file upload -> convert to Base64
  const handleImageUpload = (idx, file) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      updateParagraph(idx, { imageFile: reader.result });
    };
    reader.readAsDataURL(file);
  };

  // ✅ LINKS MANAGEMENT
  const openLinkModal = (pIdx, linkIdx = null) => {
    setCurrentParagraphIndex(pIdx);
    setEditingLinkIndex(linkIdx);
    if (linkIdx !== null) {
      setLinkForm({ ...formData.paragraphs[pIdx].links[linkIdx] });
    } else {
      setLinkForm(defaultLink);
    }
    setShowLinkModal(true);
  };

  const saveLink = () => {
    const updatedLinks = [...formData.paragraphs[currentParagraphIndex].links];
    if (editingLinkIndex !== null) {
      updatedLinks[editingLinkIndex] = linkForm;
    } else {
      updatedLinks.push(linkForm);
    }
    updateParagraph(currentParagraphIndex, { links: updatedLinks });
    setShowLinkModal(false);
  };

  const deleteLink = (pIdx, lIdx) => {
    const updatedLinks = formData.paragraphs[pIdx].links.filter((_, i) => i !== lIdx);
    updateParagraph(pIdx, { links: updatedLinks });
  };

  // ✅ BUTTONS MANAGEMENT
  const openButtonModal = (pIdx, btnIdx = null) => {
    setCurrentParagraphIndex(pIdx);
    setEditingButtonIndex(btnIdx);
    if (btnIdx !== null) {
      setButtonForm({ ...formData.paragraphs[pIdx].buttons[btnIdx] });
    } else {
      setButtonForm(defaultButton);
    }
    setShowButtonModal(true);
  };

  const saveButton = () => {
    const updatedButtons = [...formData.paragraphs[currentParagraphIndex].buttons];
    if (editingButtonIndex !== null) {
      updatedButtons[editingButtonIndex] = buttonForm;
    } else {
      updatedButtons.push(buttonForm);
    }
    updateParagraph(currentParagraphIndex, { buttons: updatedButtons });
    setShowButtonModal(false);
  };

  const deleteButton = (pIdx, bIdx) => {
    const updatedButtons = formData.paragraphs[pIdx].buttons.filter((_, i) => i !== bIdx);
    updateParagraph(pIdx, { buttons: updatedButtons });
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="container my-4">
      <h2>About Section Manager</h2>
      <Button variant="primary" className="mb-3" onClick={handleAdd}>
        Add About Section
      </Button>

      {sections.map((sec) => (
        <Card key={sec._id} className="mb-3">
          <Card.Body>
            <div className="d-flex justify-content-between">
              <div>
                <strong>{sec.order}. {sec.title}</strong>
                <br />
                <small>{sec.subtitle}</small>
                <p>{sec.paragraphs.length} Paragraph(s)</p>
              </div>
              <div>
                <Button variant="warning" size="sm" onClick={() => handleEdit(sec)}>Edit</Button>{" "}
                <Button variant="danger" size="sm" onClick={() => deleteSection(sec._id)}>Delete</Button>
              </div>
            </div>
          </Card.Body>
        </Card>
      ))}

      {/* Modal for Add/Edit Section */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingSection ? "Edit About Section" : "Add About Section"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group>
              <Form.Label>Title</Form.Label>
              <Form.Control
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
              />
            </Form.Group>
            <Form.Group>
              <Form.Label>Subtitle</Form.Label>
              <Form.Control
                value={formData.subtitle || ""}
                onChange={(e) =>
                  setFormData({ ...formData, subtitle: e.target.value })
                }
              />
            </Form.Group>

            {/* Order with + - buttons */}
            <Form.Group className="mt-2">
              <Form.Label>Order</Form.Label>
              <div className="d-flex align-items-center gap-2">
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() =>
                    setFormData((p) => ({ ...p, order: Math.max(1, p.order - 1) }))
                  }
                >
                  ➖
                </Button>
                <span>{formData.order}</span>
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() =>
                    setFormData((p) => ({ ...p, order: p.order + 1 }))
                  }
                >
                  ➕
                </Button>
              </div>
            </Form.Group>

            <hr />
            <h5>Paragraphs</h5>
            {formData.paragraphs.map((para, idx) => (
              <div key={idx} className="border p-2 mb-3">
                <Form.Group>
                  <Form.Label>Paragraph Text</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    value={para.text}
                    onChange={(e) =>
                      updateParagraph(idx, { text: e.target.value })
                    }
                  />
                </Form.Group>

                {/* Bullets */}
                <Form.Group>
                  <Form.Label>Bullets (comma-separated)</Form.Label>
                  <Form.Control
                    value={para.bullets?.join(", ") || ""}
                    onChange={(e) =>
                      updateParagraph(idx, {
                        bullets: e.target.value
                          .split(",")
                          .map((b) => b.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </Form.Group>

                {/* Links Table */}
                <div className="mt-2">
                  <h6>Links</h6>
                  {para.links.length > 0 ? (
                    <Table size="sm" bordered>
                      <thead>
                        <tr>
                          <th>Label</th>
                          <th>URL</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {para.links.map((link, lIdx) => (
                          <tr key={lIdx}>
                            <td>{link.label}</td>
                            <td>{link.url}</td>
                            <td>
                              <Button size="sm" variant="outline-warning" onClick={() => openLinkModal(idx, lIdx)}>✏</Button>{" "}
                              <Button size="sm" variant="outline-danger" onClick={() => deleteLink(idx, lIdx)}>🗑</Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  ) : (
                    <p className="text-muted">No links</p>
                  )}
                  <Button size="sm" variant="info" onClick={() => openLinkModal(idx)}>+ Add Link</Button>
                </div>

                {/* Buttons Table */}
                <div className="mt-3">
                  <h6>Buttons</h6>
                  {para.buttons.length > 0 ? (
                    <Table size="sm" bordered>
                      <thead>
                        <tr>
                          <th>Label</th>
                          <th>URL</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {para.buttons.map((btn, bIdx) => (
                          <tr key={bIdx}>
                            <td>{btn.label}</td>
                            <td>{btn.url}</td>
                            <td>
                              <Button size="sm" variant="outline-warning" onClick={() => openButtonModal(idx, bIdx)}>✏</Button>{" "}
                              <Button size="sm" variant="outline-danger" onClick={() => deleteButton(idx, bIdx)}>🗑</Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  ) : (
                    <p className="text-muted">No buttons</p>
                  )}
                  <Button size="sm" variant="info" onClick={() => openButtonModal(idx)}>+ Add Button</Button>
                </div>

                {/* Image Upload */}
                <Form.Group className="mt-3">
                  <Form.Label>Image</Form.Label>
                  <div className="d-flex align-items-center gap-3">
                    {para.imageFile ? (
                      <img
                        src={para.imageFile}
                        alt="preview"
                        style={{ height: "60px", borderRadius: "4px" }}
                      />
                    ) : para.imageUrl ? (
                      <img
                        src={para.imageUrl}
                        alt="preview"
                        style={{ height: "60px", borderRadius: "4px" }}
                      />
                    ) : (
                      <span className="text-muted">No Image</span>
                    )}

                    <Form.Control
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(idx, e.target.files[0])}
                    />
                  </div>
                </Form.Group>

                <Button
                  variant="danger"
                  size="sm"
                  className="mt-2"
                  onClick={() => deleteParagraph(idx)}
                >
                  Delete Paragraph
                </Button>
              </div>
            ))}

            <Button variant="info" size="sm" onClick={addParagraph}>
              + Add Paragraph
            </Button>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={saveSection}>
            Save Section
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Link Modal */}
      <Modal show={showLinkModal} onHide={() => setShowLinkModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{editingLinkIndex !== null ? "Edit Link" : "Add Link"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group>
              <Form.Label>Label</Form.Label>
              <Form.Control
                value={linkForm.label}
                onChange={(e) => setLinkForm({ ...linkForm, label: e.target.value })}
              />
            </Form.Group>
            <Form.Group>
              <Form.Label>URL</Form.Label>
              <Form.Control
                value={linkForm.url}
                onChange={(e) => setLinkForm({ ...linkForm, url: e.target.value })}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowLinkModal(false)}>Cancel</Button>
          <Button variant="primary" onClick={saveLink}>Save</Button>
        </Modal.Footer>
      </Modal>

      {/* Button Modal */}
      <Modal show={showButtonModal} onHide={() => setShowButtonModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{editingButtonIndex !== null ? "Edit Button" : "Add Button"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group>
              <Form.Label>Label</Form.Label>
              <Form.Control
                value={buttonForm.label}
                onChange={(e) => setButtonForm({ ...buttonForm, label: e.target.value })}
              />
            </Form.Group>
            <Form.Group>
              <Form.Label>URL</Form.Label>
              <Form.Control
                value={buttonForm.url}
                onChange={(e) => setButtonForm({ ...buttonForm, url: e.target.value })}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowButtonModal(false)}>Cancel</Button>
          <Button variant="primary" onClick={saveButton}>Save</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default AboutSectionManager;
