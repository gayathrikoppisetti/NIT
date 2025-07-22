import React, { useState, useEffect } from "react";
import api from "../services/api";

const HeaderBrandManager = () => {
  const [brand, setBrand] = useState(null);

  const [titles, setTitles] = useState({ titlePrimary: "", titleSecondary: "" });
  const [iconForm, setIconForm] = useState({ link: "", order: 0, file: null });

  const [editIconId, setEditIconId] = useState(null);
  const [editIconForm, setEditIconForm] = useState({
    link: "",
    order: 0,
    file: null,
    preview: null,
  });

  const [alert, setAlert] = useState({ show: false, message: "", type: "success" });

  // Modal state for delete confirmation
  const [deleteModal, setDeleteModal] = useState({ show: false, iconId: null });

  const showMsg = (msg, type = "success") => {
    setAlert({ show: true, message: msg, type });
    setTimeout(() => setAlert({ show: false, message: "", type: "" }), 3000);
  };

  const fetchBrand = async () => {
    try {
      const res = await api.get("/header-brand");
      setBrand(res.data);
      setTitles({
        titlePrimary: res.data.titlePrimary,
        titleSecondary: res.data.titleSecondary,
      });
    } catch (err) {
      console.error(err);
      showMsg("Failed to fetch header brand", "danger");
    }
  };

  useEffect(() => {
    fetchBrand();
  }, []);

  const updateTitles = async () => {
    try {
      const res = await api.put("/header-brand/titles", titles);
      setBrand(res.data);
      showMsg("Titles updated");
    } catch {
      showMsg("Failed to update titles", "danger");
    }
  };

  const uploadIcon = async () => {
    if (!iconForm.file || !iconForm.link) {
      return showMsg("Icon & link required", "danger");
    }

    const formData = new FormData();
    formData.append("icon", iconForm.file);
    formData.append("link", iconForm.link);
    formData.append("order", iconForm.order);

    try {
      const res = await api.post("/header-brand/icons", formData);
      setBrand(res.data);
      setIconForm({ link: "", order: 0, file: null });
      showMsg("Icon added");
    } catch {
      showMsg("Upload failed", "danger");
    }
  };

  const startEditIcon = (icon) => {
    setEditIconId(icon._id);
    setEditIconForm({
      link: icon.link,
      order: icon.order || 0,
      file: null,
      preview: null,
    });
  };

  const cancelEdit = () => {
    setEditIconId(null);
    setEditIconForm({ link: "", order: 0, file: null, preview: null });
  };

  const saveIconEdit = async (iconId) => {
    try {
      if (editIconForm.file) {
        const formData = new FormData();
        formData.append("link", editIconForm.link);
        formData.append("order", editIconForm.order);
        formData.append("icon", editIconForm.file);

        const res = await api.put(`/header-brand/icons/${iconId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setBrand(res.data);
      } else {
        const res = await api.put(`/header-brand/icons/${iconId}`, {
          link: editIconForm.link,
          order: editIconForm.order,
        });
        setBrand(res.data);
      }
      setEditIconId(null);
      showMsg("Icon updated");
    } catch (err) {
      console.error(err);
      showMsg("Update failed", "danger");
    }
  };

  // Show confirmation modal instead of directly deleting
  const confirmDeleteIcon = (iconId) => {
    setDeleteModal({ show: true, iconId });
  };

  // Delete after confirmation
  const handleDeleteConfirmed = async () => {
    try {
      await api.delete(`/header-brand/icons/${deleteModal.iconId}`);
      fetchBrand();
      setDeleteModal({ show: false, iconId: null });
      showMsg("Icon deleted");
    } catch {
      showMsg("Delete failed", "danger");
    }
  };

  if (!brand) return <div className="p-3">Loading...</div>;

  return (
    <div className="container py-4">
      <h2 className="mb-4">Manage Header Branding</h2>

      {/* Alert */}
      {alert.show && (
        <div className={`alert alert-${alert.type}`} role="alert">
          {alert.message}
        </div>
      )}

      {/* Brand Titles */}
      <div className="card p-3 mb-4">
        <h5>Brand Titles</h5>
        <input
          type="text"
          className="form-control mb-2"
          placeholder="Primary Title"
          value={titles.titlePrimary}
          onChange={(e) =>
            setTitles({ ...titles, titlePrimary: e.target.value })
          }
        />
        <input
          type="text"
          className="form-control mb-2"
          placeholder="Secondary Title"
          value={titles.titleSecondary}
          onChange={(e) =>
            setTitles({ ...titles, titleSecondary: e.target.value })
          }
        />
        <button className="btn btn-primary" onClick={updateTitles}>
          Save Titles
        </button>
      </div>

      {/* Add New Icon */}
      <div className="card p-3 mb-4">
        <h5>Add New Icon</h5>
        <input
          type="text"
          className="form-control mb-2"
          placeholder="Icon Link (URL)"
          value={iconForm.link}
          onChange={(e) => setIconForm({ ...iconForm, link: e.target.value })}
        />
        <input
          type="number"
          className="form-control mb-2"
          placeholder="Order (optional)"
          value={iconForm.order}
          onChange={(e) => setIconForm({ ...iconForm, order: e.target.value })}
        />
        <input
          type="file"
          className="form-control mb-2"
          onChange={(e) =>
            setIconForm({ ...iconForm, file: e.target.files[0] })
          }
        />
        <button className="btn btn-success mt-2" onClick={uploadIcon}>
          Upload Icon
        </button>
      </div>

      {/* Existing Icons */}
      <h5>Existing Icons</h5>
      {brand.icons
        .sort((a, b) => a.order - b.order)
        .map((icon) => {
          const isEditing = editIconId === icon._id;
          return (
            <div
              key={icon._id}
              className="card mb-3 p-3 d-flex flex-row align-items-center"
            >
              {/* Icon Image */}
              <img
                src={
                  isEditing && editIconForm.preview
                    ? editIconForm.preview
                    : icon.imageUrl
                }
                alt="icon"
                className="rounded me-3"
                style={{
                  width: "80px",
                  height: "80px",
                  objectFit: "cover",
                }}
              />

              {/* Right side */}
              <div className="flex-fill">
                {isEditing ? (
                  <>
                    <input
                      className="form-control mb-2"
                      placeholder="Icon Link"
                      value={editIconForm.link}
                      onChange={(e) =>
                        setEditIconForm({
                          ...editIconForm,
                          link: e.target.value,
                        })
                      }
                    />
                    <input
                      className="form-control mb-2"
                      type="number"
                      placeholder="Order"
                      value={editIconForm.order}
                      onChange={(e) =>
                        setEditIconForm({
                          ...editIconForm,
                          order: e.target.value,
                        })
                      }
                    />
                    <input
                      type="file"
                      className="form-control mb-2"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const previewURL = URL.createObjectURL(file);
                          setEditIconForm({
                            ...editIconForm,
                            file,
                            preview: previewURL,
                          });
                        }
                      }}
                    />
                    <button
                      className="btn btn-success me-2"
                      onClick={() => saveIconEdit(icon._id)}
                    >
                      Save
                    </button>
                    <button
                      className="btn btn-secondary"
                      onClick={cancelEdit}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <a
                      href={icon.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {icon.link}
                    </a>
                    <div className="text-muted small">
                      Order: {icon.order}
                    </div>
                    <button
                      className="btn btn-warning btn-sm me-2 mt-2"
                      onClick={() => startEditIcon(icon)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-danger btn-sm mt-2"
                      onClick={() => confirmDeleteIcon(icon._id)}
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div
          className="modal fade show"
          style={{ display: "block", background: "rgba(0,0,0,0.4)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title text-danger">
                  Confirm Icon Delete
                </h5>
                <button
                  className="btn-close"
                  onClick={() =>
                    setDeleteModal({ show: false, iconId: null })
                  }
                ></button>
              </div>
              <div className="modal-body">
                Are you sure you want to{" "}
                <strong>delete this header icon?</strong>
                <br />
                <span className="text-danger">
                  This action cannot be undone!
                </span>
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() =>
                    setDeleteModal({ show: false, iconId: null })
                  }
                >
                  Cancel
                </button>
                <button
                  className="btn btn-danger"
                  onClick={handleDeleteConfirmed}
                >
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

export default HeaderBrandManager;
