import React, { useState, useEffect } from "react";
import api from "../services/api";

const CarouselManager = () => {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", link: "", image: null });
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({ title: "", description: "", link: "" });
  const [alert, setAlert] = useState({ show: false, message: "", type: "success" });

  // Delete modal state
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null });

  // Fetch carousel items
  const fetchItems = async () => {
    try {
      const res = await api.get("/carousel");
      setItems(res.data);
    } catch (err) {
      showMsg("Failed to load carousel items", "danger");
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  // Show alert message
  const showMsg = (message, type = "success") => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: "", type: "success" }), 3000);
  };

  // Upload new carousel item
  const handleUpload = async () => {
    if (!form.image || !form.title) {
      return showMsg("Image & Title required", "danger");
    }

    const formData = new FormData();
    formData.append("image", form.image);
    formData.append("title", form.title);
    formData.append("description", form.description);
    formData.append("link", form.link);

    try {
      const res = await api.post("/carousel", formData);
      setItems([res.data, ...items]);
      setForm({ title: "", description: "", link: "", image: null });
      document.querySelector("#carouselImage").value = ""; // reset file input
      showMsg("Item added successfully");
    } catch (err) {
      showMsg("Upload failed", "danger");
    }
  };

  // Open delete confirmation modal
  const confirmDeleteModal = (id) => {
    setDeleteModal({ show: true, id });
  };

  // Delete item after confirmation
  const handleDeleteConfirmed = async () => {
    try {
      await api.delete(`/carousel/${deleteModal.id}`);
      setItems(items.filter((item) => item._id !== deleteModal.id));
      setDeleteModal({ show: false, id: null });
      showMsg("Deleted successfully");
    } catch {
      showMsg("Delete failed", "danger");
    }
  };

  // Start editing
  const startEdit = (item) => {
    setEditId(item._id);
    setEditForm({
      title: item.title,
      description: item.description,
      link: item.link,
    });
  };

  // Save edited item
  const saveEdit = async (id) => {
    try {
      const res = await api.put(`/carousel/${id}`, editForm);
      setItems(items.map((item) => (item._id === id ? res.data : item)));
      setEditId(null);
      showMsg("Updated successfully");
    } catch {
      showMsg("Update failed", "danger");
    }
  };

  return (
    <div className="container my-4">
      <h2 className="mb-4">Manage Carousel Items</h2>

      {/* Alert message */}
      {alert.show && (
        <div className={`alert alert-${alert.type}`} role="alert">
          {alert.message}
        </div>
      )}

      {/* Upload new carousel item */}
      <div className="card mb-4 shadow-sm">
        <div className="card-body">
          <h5 className="card-title">Add New Carousel Item</h5>
          <div className="mb-3">
            <label className="form-label">Title</label>
            <input
              type="text"
              className="form-control"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Link (optional)</label>
            <input
              type="text"
              className="form-control"
              value={form.link}
              onChange={(e) => setForm({ ...form, link: e.target.value })}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Image</label>
            <input
              id="carouselImage"
              type="file"
              className="form-control"
              onChange={(e) => setForm({ ...form, image: e.target.files[0] })}
            />
          </div>

          <button className="btn btn-primary" onClick={handleUpload}>
            Upload
          </button>
        </div>
      </div>

      {/* Carousel Items */}
      <div className="row">
        {items.map((item) => (
          <div className="col-md-4 mb-4" key={item._id}>
            <div className="card shadow-sm h-100">
              <img
                src={item.imageUrl}
                className="card-img-top"
                alt={item.title}
                style={{ height: "160px", objectFit: "cover" }}
              />

              <div className="card-body">
                {editId === item._id ? (
                  <>
                    <input
                      type="text"
                      className="form-control mb-2"
                      placeholder="Title"
                      value={editForm.title}
                      onChange={(e) =>
                        setEditForm({ ...editForm, title: e.target.value })
                      }
                    />
                    <textarea
                      className="form-control mb-2"
                      placeholder="Description"
                      value={editForm.description}
                      onChange={(e) =>
                        setEditForm({ ...editForm, description: e.target.value })
                      }
                    />
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Link"
                      value={editForm.link}
                      onChange={(e) =>
                        setEditForm({ ...editForm, link: e.target.value })
                      }
                    />
                  </>
                ) : (
                  <>
                    <h5 className="card-title">{item.title}</h5>
                    <p className="card-text">{item.description}</p>
                    {item.link && (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary small"
                      >
                        {item.link}
                      </a>
                    )}
                  </>
                )}
              </div>

              <div className="card-footer d-flex justify-content-between">
                {editId === item._id ? (
                  <button
                    className="btn btn-success btn-sm"
                    onClick={() => saveEdit(item._id)}
                  >
                    ✅ Save
                  </button>
                ) : (
                  <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => startEdit(item)}
                  >
                    ✏️ Edit
                  </button>
                )}
                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => confirmDeleteModal(item._id)}
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {items.length === 0 && (
        <div className="text-center text-muted mt-3">
          No carousel items found. Add your first one above.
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
                <h5 className="modal-title text-danger">Confirm Delete</h5>
                <button
                  className="btn-close"
                  onClick={() => setDeleteModal({ show: false, id: null })}
                ></button>
              </div>
              <div className="modal-body">
                Are you sure you want to <strong>delete</strong> this carousel item?
                <br />
                <span className="text-danger">
                  This action cannot be undone!
                </span>
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setDeleteModal({ show: false, id: null })}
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

export default CarouselManager;
