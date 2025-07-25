import React, { useState, useEffect } from "react";
import api from "../services/api";

const PageContentManager = () => {
  const [pages, setPages] = useState([]);        // ✅ dynamic pages from backend
  const [selectedPage, setSelectedPage] = useState("");
  const [sections, setSections] = useState([]);
  const [alert, setAlert] = useState({ show: false, message: "", type: "success" });
  const [loading, setLoading] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ show: false, sectionId: null });

  const showMsg = (msg, type = "success") => {
    setAlert({ show: true, message: msg, type });
    setTimeout(() => setAlert({ show: false, message: "", type: "" }), 3000);
  };

  // ✅ Fetch all distinct pages dynamically
  const fetchPages = async () => {
    try {
      const res = await api.get("/sections/pages"); // <-- NEW API
      setPages(res.data.pages || []);
    } catch (err) {
      console.error(err);
      showMsg("Failed to load pages", "danger");
    }
  };

  // ✅ Fetch sections for selected page
  const fetchSections = async (page) => {
    if (!page) return;
    setLoading(true);
    try {
      const res = await api.get(`/sections/page/${page}`);
      setSections(res.data);
    } catch (err) {
      console.error(err);
      showMsg("Failed to fetch sections", "danger");
    }
    setLoading(false);
  };

  // ✅ On mount load pages
  useEffect(() => {
    fetchPages();
  }, []);

  // ✅ When page changes, fetch its sections
  useEffect(() => {
    if (selectedPage) fetchSections(selectedPage);
  }, [selectedPage]);

  const startEditSection = (section) => {
    setEditingSection(JSON.parse(JSON.stringify(section))); // deep copy
  };

  const cancelEdit = () => setEditingSection(null);

  // ✅ Save section (create or update)
  const saveSectionEdit = async () => {
    try {
      if (editingSection._id) {
        await api.put(`/sections/${editingSection._id}`, editingSection);
        showMsg("Section updated!");
      } else {
        await api.post(`/sections`, editingSection);
        showMsg("Section created!");
        fetchPages(); // <-- refresh pages in case it's a new page
      }
      setEditingSection(null);
      fetchSections(selectedPage);
    } catch (err) {
      console.error(err);
      showMsg("Save failed", "danger");
    }
  };

  const confirmDeleteSection = (sectionId) => {
    setDeleteModal({ show: true, sectionId });
  };

  const handleDeleteConfirmed = async () => {
    try {
      await api.delete(`/sections/${deleteModal.sectionId}`);
      fetchSections(selectedPage);
      setDeleteModal({ show: false, sectionId: null });
      showMsg("Section deleted");
    } catch {
      showMsg("Delete failed", "danger");
    }
  };

  const handleImageUpload = async (file, paraIndex) => {
    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await api.post("/sections/upload-image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      editingSection.paragraphs[paraIndex].imageUrl = res.data.imageUrl;
      editingSection.paragraphs[paraIndex].imagePublicId = res.data.imagePublicId;
      setEditingSection({ ...editingSection });
      showMsg("Image uploaded");
    } catch (err) {
      console.error(err);
      showMsg("Image upload failed", "danger");
    }
  };

  const addParagraph = () => {
    editingSection.paragraphs.push({
      text: "",
      bullets: [],
      links: [],
      buttons: [],
      imageUrl: "",
      imagePublicId: "",
    });
    setEditingSection({ ...editingSection });
  };

  const addBulletToParagraph = (paraIndex) => {
    editingSection.paragraphs[paraIndex].bullets.push("");
    setEditingSection({ ...editingSection });
  };

  const addLinkToParagraph = (paraIndex) => {
    editingSection.paragraphs[paraIndex].links.push({ label: "", url: "" });
    setEditingSection({ ...editingSection });
  };

  const addButtonToParagraph = (paraIndex) => {
    editingSection.paragraphs[paraIndex].buttons.push({ label: "", url: "" });
    setEditingSection({ ...editingSection });
  };

  return (
    <div className="container py-4">
      <h2 className="mb-4">Manage Page Content</h2>

      {/* Alert */}
      {alert.show && (
        <div className={`alert alert-${alert.type}`} role="alert">
          {alert.message}
        </div>
      )}

      {/* Page Selector */}
      <div className="mb-4">
        <label>Select Page:</label>
        <select
          className="form-select"
          value={selectedPage}
          onChange={(e) => setSelectedPage(e.target.value)}
        >
          <option value="">-- Choose Page --</option>
          {pages.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      {/* Loading Spinner */}
      {loading && <div>Loading...</div>}

      {/* Sections List */}
      {!editingSection &&
        sections.map((section) => (
          <div key={section._id} className="card p-3 mb-3">
            <h4>{section.title}</h4>
            {section.subtitle && <h6>{section.subtitle}</h6>}
            <button
              className="btn btn-warning btn-sm me-2"
              onClick={() => startEditSection(section)}
            >
              Edit
            </button>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => confirmDeleteSection(section._id)}
            >
              Delete
            </button>
          </div>
        ))}

      {/* Add New Section */}
      {!editingSection && (
        <button
          className="btn btn-primary"
          onClick={() =>
            setEditingSection({
              page: selectedPage || "",  // prefill if selected
              title: "",
              subtitle: "",
              paragraphs: [],
            })
          }
        >
          + Add New Section
        </button>
      )}

      {/* Edit/Create Section Form */}
      {editingSection && (
        <div className="card p-4 mb-4">
          <h4>{editingSection._id ? "Edit Section" : "New Section"}</h4>

          {/* ✅ NEW: Page input (select existing OR type new page) */}
          {!editingSection._id && (
            <div className="mb-2">
              <label>Page:</label>
              <input
                className="form-control"
                placeholder="Enter page name (or choose existing)"
                value={editingSection.page}
                onChange={(e) =>
                  setEditingSection({ ...editingSection, page: e.target.value })
                }
                list="existingPages"
              />
              <datalist id="existingPages">
                {pages.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </div>
          )}

          <input
            className="form-control mb-2"
            placeholder="Title"
            value={editingSection.title}
            onChange={(e) =>
              setEditingSection({ ...editingSection, title: e.target.value })
            }
          />
          <input
            className="form-control mb-2"
            placeholder="Subtitle"
            value={editingSection.subtitle}
            onChange={(e) =>
              setEditingSection({ ...editingSection, subtitle: e.target.value })
            }
          />

          {/* Paragraphs */}
          {editingSection.paragraphs.map((para, idx) => (
            <div key={idx} className="border p-3 mb-3 rounded">
              <textarea
                className="form-control mb-2"
                placeholder="Paragraph text"
                value={para.text}
                onChange={(e) => {
                  editingSection.paragraphs[idx].text = e.target.value;
                  setEditingSection({ ...editingSection });
                }}
              />

              {/* Bullets */}
              <strong>Bullets:</strong>
              {para.bullets.map((bullet, bIdx) => (
                <input
                  key={bIdx}
                  className="form-control mb-1"
                  placeholder={`Bullet ${bIdx + 1}`}
                  value={bullet}
                  onChange={(e) => {
                    editingSection.paragraphs[idx].bullets[bIdx] = e.target.value;
                    setEditingSection({ ...editingSection });
                  }}
                />
              ))}
              <button
                className="btn btn-sm btn-outline-secondary mb-2"
                onClick={() => addBulletToParagraph(idx)}
              >
                + Add Bullet
              </button>

              {/* Links */}
              <strong>Links:</strong>
              {para.links.map((link, lIdx) => (
                <div key={lIdx} className="d-flex gap-2 mb-1">
                  <input
                    className="form-control"
                    placeholder="Label"
                    value={link.label}
                    onChange={(e) => {
                      editingSection.paragraphs[idx].links[lIdx].label =
                        e.target.value;
                      setEditingSection({ ...editingSection });
                    }}
                  />
                  <input
                    className="form-control"
                    placeholder="URL"
                    value={link.url}
                    onChange={(e) => {
                      editingSection.paragraphs[idx].links[lIdx].url =
                        e.target.value;
                      setEditingSection({ ...editingSection });
                    }}
                  />
                </div>
              ))}
              <button
                className="btn btn-sm btn-outline-secondary mb-2"
                onClick={() => addLinkToParagraph(idx)}
              >
                + Add Link
              </button>

              {/* Buttons */}
              <strong>Buttons:</strong>
              {para.buttons.map((btn, btnIdx) => (
                <div key={btnIdx} className="d-flex gap-2 mb-1">
                  <input
                    className="form-control"
                    placeholder="Button Label"
                    value={btn.label}
                    onChange={(e) => {
                      editingSection.paragraphs[idx].buttons[btnIdx].label =
                        e.target.value;
                      setEditingSection({ ...editingSection });
                    }}
                  />
                  <input
                    className="form-control"
                    placeholder="Button URL"
                    value={btn.url}
                    onChange={(e) => {
                      editingSection.paragraphs[idx].buttons[btnIdx].url =
                        e.target.value;
                      setEditingSection({ ...editingSection });
                    }}
                  />
                </div>
              ))}
              <button
                className="btn btn-sm btn-outline-secondary mb-2"
                onClick={() => addButtonToParagraph(idx)}
              >
                + Add Button
              </button>

              {/* Image Upload */}
              {para.imageUrl && (
                <img
                  src={para.imageUrl}
                  alt="para"
                  style={{ width: "150px", height: "auto", marginBottom: "8px" }}
                />
              )}
              <input
                type="file"
                className="form-control mb-2"
                onChange={(e) => handleImageUpload(e.target.files[0], idx)}
              />
            </div>
          ))}

          <button className="btn btn-outline-primary mb-3" onClick={addParagraph}>
            + Add Paragraph
          </button>

          <div>
            <button className="btn btn-success me-2" onClick={saveSectionEdit}>
              Save
            </button>
            <button className="btn btn-secondary" onClick={cancelEdit}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div
          className="modal fade show"
          style={{ display: "block", background: "rgba(0,0,0,0.4)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title text-danger">Confirm Section Delete</h5>
                <button
                  className="btn-close"
                  onClick={() => setDeleteModal({ show: false, sectionId: null })}
                ></button>
              </div>
              <div className="modal-body">
                Are you sure you want to{" "}
                <strong>delete this section?</strong>
                <br />
                <span className="text-danger">This action cannot be undone!</span>
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setDeleteModal({ show: false, sectionId: null })}
                >
                  Cancel
                </button>
                <button className="btn btn-danger" onClick={handleDeleteConfirmed}>
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PageContentManager;
