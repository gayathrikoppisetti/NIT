import React, { useEffect, useState, useCallback } from "react";
import api from "../services/api";

const NavbarManager = () => {
  const [navItems, setNavItems] = useState([]);
  const [newItem, setNewItem] = useState({ title: "", url: "", order: 0, visible: true });
  const [childInputs, setChildInputs] = useState({});
  const [expandedItems, setExpandedItems] = useState({});
  const [loading, setLoading] = useState(false);
  const [alertMsg, setAlertMsg] = useState({ show: false, type: "success", message: "" });

  const [editItem, setEditItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);

  const showNotification = (message, type = "success") => {
    setAlertMsg({ show: true, type, message });
    setTimeout(() => setAlertMsg({ show: false, message: "" }), 3000);
  };

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/navbar");
      setNavItems(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Failed to load navbar items", err);
      showNotification("Failed to load navbar items", "danger");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const toggleVisibility = async (item) => {
    try {
      setLoading(true);
      await api.patch(`/navbar/${item._id}`, { visible: !item.visible });
      fetchItems();
      showNotification(`Visibility updated for "${item.title}"`);
    } catch (err) {
      console.error(err);
      showNotification("Visibility toggle failed", "danger");
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!newItem.title.trim() || !newItem.url.trim()) {
      showNotification("Title & URL are required", "danger");
      return;
    }
    try {
      setLoading(true);
      await api.post("/navbar", newItem);
      fetchItems();
      setNewItem({ title: "", url: "", order: 0, visible: true });
      showNotification("New navigation item added");
    } catch (err) {
      console.error(err);
      showNotification("Failed to add item", "danger");
      setLoading(false);
    }
  };

  const handleChildInputChange = (parentId, field, value) => {
    setChildInputs((prev) => ({
      ...prev,
      [parentId]: { ...prev[parentId], [field]: value },
    }));
  };

  const addChild = async (parentId) => {
    const input = childInputs[parentId];
    if (!input || !input.title?.trim() || !input.url?.trim()) {
      showNotification("Child title & URL required", "danger");
      return;
    }
    try {
      setLoading(true);
      await api.post(`/navbar/${parentId}/children`, {
        title: input.title.trim(),
        url: input.url.trim(),
        order: input.order ? parseInt(input.order) : 0,
        visible: true,
      });
      setChildInputs((prev) => ({ ...prev, [parentId]: {} }));
      fetchItems();
      showNotification("Child item added");
    } catch (err) {
      console.error(err);
      showNotification("Failed to add child item", "danger");
      setLoading(false);
    }
  };

  const editChild = async (parentId, child) => {
    const newTitle = prompt("New child title:", child.title);
    if (!newTitle || !newTitle.trim()) return;
    const newUrl = prompt("New child URL:", child.url);
    if (!newUrl || !newUrl.trim()) return;
    try {
      setLoading(true);
      await api.patch(`/navbar/${parentId}/children/${child._id}`, {
        title: newTitle.trim(),
        url: newUrl.trim(),
      });
      fetchItems();
      showNotification("Child item updated");
    } catch (err) {
      console.error(err);
      showNotification("Failed to update child item", "danger");
      setLoading(false);
    }
  };

  const deleteChild = async (parentId, childId) => {
    if (!window.confirm("Delete this child item?")) return;
    try {
      setLoading(true);
      await api.delete(`/navbar/${parentId}/children/${childId}`);
      fetchItems();
      showNotification("Child item deleted");
    } catch (err) {
      console.error(err);
      showNotification("Failed to delete child item", "danger");
      setLoading(false);
    }
  };

  const toggleChildVisibility = async (parentId, childId, currentVisibility) => {
    try {
      setLoading(true);
      await api.patch(`/navbar/${parentId}/children/${childId}`, { visible: !currentVisibility });
      fetchItems();
      showNotification("Child visibility updated");
    } catch (err) {
      console.error(err);
      showNotification("Failed to update child visibility", "danger");
      setLoading(false);
    }
  };

  const saveEditedItem = async () => {
    try {
      setLoading(true);
      await api.patch(`/navbar/${editItem._id}`, {
        title: editItem.title,
        url: editItem.url,
        order: editItem.order,
        visible: editItem.visible,
      });
      fetchItems();
      setEditItem(null);
      showNotification("Navigation item updated");
    } catch (err) {
      console.error(err);
      showNotification("Failed to update item", "danger");
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    try {
      setLoading(true);
      await api.delete(`/navbar/${deleteItem._id}`);
      fetchItems();
      setDeleteItem(null);
      showNotification("Item deleted");
    } catch (err) {
      console.error(err);
      showNotification("Failed to delete item", "danger");
      setLoading(false);
    }
  };

  const toggleExpand = (itemId) => {
    setExpandedItems((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  return (
    <div className="container py-4">
      <h2 className="mb-4">Navbar Manager</h2>

      {alertMsg.show && (
        <div className={`alert alert-${alertMsg.type}`}>{alertMsg.message}</div>
      )}

      {/* Add New Parent Item */}
      <div className="card mb-4">
        <div className="card-header">Add New Navigation Item</div>
        <div className="card-body">
          <div className="row g-2">
            <div className="col-md-4">
              <input
                type="text"
                className="form-control"
                placeholder="Title"
                value={newItem.title}
                onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <input
                type="text"
                className="form-control"
                placeholder="URL"
                value={newItem.url}
                onChange={(e) => setNewItem({ ...newItem, url: e.target.value })}
              />
            </div>
            <div className="col-md-2">
              <input
                type="number"
                className="form-control"
                placeholder="Order"
                value={newItem.order}
                onChange={(e) =>
                  setNewItem({ ...newItem, order: parseInt(e.target.value) || 0 })
                }
              />
            </div>
            <div className="col-md-2">
              <button
                className="btn btn-primary w-100"
                onClick={handleAdd}
                disabled={loading}
              >
                + Add Item
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Existing Nav Items */}
      <h4>Navigation Items</h4>
      <div className="row">
        {navItems.sort((a, b) => a.order - b.order).map((item) => (
          <div className="col-md-6 mb-3" key={item._id}>
            <div
              className={`card ${item.visible ? "" : "border-warning opacity-75"}`}
            >
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="card-title mb-1">{item.title}</h5>
                    <small className="text-muted">{item.url} (Order {item.order})</small>
                  </div>
                  <div>
                    <button
                      className={`btn btn-sm ${
                        item.visible ? "btn-outline-secondary" : "btn-outline-success"
                      } me-1`}
                      onClick={() => toggleVisibility(item)}
                    >
                      {item.visible ? "Hide" : "Show"}
                    </button>
                    <button
                      className="btn btn-sm btn-outline-primary me-1"
                      onClick={() => setEditItem({ ...item })}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger me-1"
                      onClick={() => setDeleteItem(item)}
                    >
                      Delete
                    </button>
                    <button
                      className="btn btn-sm btn-outline-dark"
                      onClick={() => toggleExpand(item._id)}
                    >
                      {expandedItems[item._id] ? "Collapse" : "Expand"}
                    </button>
                  </div>
                </div>

                {expandedItems[item._id] && (
                  <div className="mt-3">
                    <h6>Dropdown Items</h6>
                    {item.children?.length ? (
                      item.children.sort((a, b) => a.order - b.order).map((child) => (
                        <div
                          key={child._id}
                          className="d-flex justify-content-between align-items-center border rounded p-2 mb-2"
                        >
                          <div>
                            <strong>{child.title}</strong>{" "}
                            <small className="text-muted">
                              ({child.url}, Order {child.order})
                            </small>
                          </div>
                          <div>
                            <button
                              className={`btn btn-sm ${
                                child.visible
                                  ? "btn-outline-secondary"
                                  : "btn-outline-success"
                              } me-1`}
                              onClick={() =>
                                toggleChildVisibility(item._id, child._id, child.visible)
                              }
                            >
                              {child.visible ? "Hide" : "Show"}
                            </button>
                            <button
                              className="btn btn-sm btn-outline-primary me-1"
                              onClick={() => editChild(item._id, child)}
                            >
                              Edit
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => deleteChild(item._id, child._id)}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="alert alert-info">No dropdown items yet</div>
                    )}

                    {/* Add New Dropdown */}
                    <h6 className="mt-3">Add Dropdown Item</h6>
                    <div className="row g-2">
                      <div className="col-md-4">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Title"
                          value={childInputs[item._id]?.title || ""}
                          onChange={(e) =>
                            handleChildInputChange(item._id, "title", e.target.value)
                          }
                        />
                      </div>
                      <div className="col-md-4">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="URL"
                          value={childInputs[item._id]?.url || ""}
                          onChange={(e) =>
                            handleChildInputChange(item._id, "url", e.target.value)
                          }
                        />
                      </div>
                      <div className="col-md-2">
                        <input
                          type="number"
                          className="form-control"
                          placeholder="Order"
                          value={childInputs[item._id]?.order || ""}
                          onChange={(e) =>
                            handleChildInputChange(item._id, "order", e.target.value)
                          }
                        />
                      </div>
                      <div className="col-md-2">
                        <button
                          className="btn btn-success w-100"
                          onClick={() => addChild(item._id)}
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {!navItems.length && !loading && (
        <div className="alert alert-info mt-3">
          No navigation items yet. Add your first one above.
        </div>
      )}

      {/* Edit Modal */}
      {editItem && (
        <div className="modal show d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5>Edit Navigation Item</h5>
                <button
                  className="btn-close"
                  onClick={() => setEditItem(null)}
                ></button>
              </div>
              <div className="modal-body">
                <input
                  type="text"
                  className="form-control mb-2"
                  placeholder="Title"
                  value={editItem.title}
                  onChange={(e) =>
                    setEditItem({ ...editItem, title: e.target.value })
                  }
                />
                <input
                  type="text"
                  className="form-control mb-2"
                  placeholder="URL"
                  value={editItem.url}
                  onChange={(e) =>
                    setEditItem({ ...editItem, url: e.target.value })
                  }
                />
                <input
                  type="number"
                  className="form-control mb-2"
                  placeholder="Order"
                  value={editItem.order}
                  onChange={(e) =>
                    setEditItem({ ...editItem, order: parseInt(e.target.value) })
                  }
                />
                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={editItem.visible}
                    onChange={(e) =>
                      setEditItem({ ...editItem, visible: e.target.checked })
                    }
                  />
                  <label className="form-check-label">Visible</label>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setEditItem(null)}>
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={saveEditedItem}>
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteItem && (
        <div className="modal show d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5>Confirm Delete</h5>
                <button
                  className="btn-close"
                  onClick={() => setDeleteItem(null)}
                ></button>
              </div>
              <div className="modal-body">
                Are you sure you want to delete <strong>{deleteItem.title}</strong>?
                This will also remove all dropdowns.
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setDeleteItem(null)}>
                  Cancel
                </button>
                <button className="btn btn-danger" onClick={confirmDelete}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NavbarManager;
