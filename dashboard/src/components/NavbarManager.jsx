import React, { useEffect, useState } from "react";
import { Button, Card, Modal, Form, Table } from "react-bootstrap";
import api from "../services/api";

const NavbarManager = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [showChildModal, setShowChildModal] = useState(false);
  const [parentForChild, setParentForChild] = useState(null);
  const [editingChild, setEditingChild] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    url: "",
    order: 1,
    visible: true,
  });

  const fetchItems = async () => {
    setLoading(true);
    const res = await api.get("/navbar");
    setItems(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleAdd = () => {
    setEditingItem(null);
    setFormData({ title: "", url: "", order: 1, visible: true });
    setShowModal(true);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      url: item.url,
      order: item.order,
      visible: item.visible,
    });
    setShowModal(true);
  };

  const saveItem = async () => {
    if (editingItem) {
      await api.patch(`/navbar/${editingItem._id}`, formData);
    } else {
      await api.post("/navbar", formData);
    }
    setShowModal(false);
    fetchItems();
  };

  const deleteItem = async (id) => {
    if (window.confirm("Delete this navbar item?")) {
      await api.delete(`/navbar/${id}`);
      fetchItems();
    }
  };

  const handleAddChild = (parent) => {
    setParentForChild(parent);
    setEditingChild(null);
    setFormData({ title: "", url: "", order: 1, visible: true });
    setShowChildModal(true);
  };

  const handleEditChild = (parent, child) => {
    setParentForChild(parent);
    setEditingChild(child);
    setFormData({
      title: child.title,
      url: child.url,
      order: child.order,
      visible: child.visible,
    });
    setShowChildModal(true);
  };

  const saveChild = async () => {
    if (editingChild) {
      await api.patch(
        `/navbar/${parentForChild._id}/children/${editingChild._id}`,
        formData
      );
    } else {
      await api.post(`/navbar/${parentForChild._id}/children`, formData);
    }
    setShowChildModal(false);
    fetchItems();
  };

  const deleteChild = async (parent, childId) => {
    if (window.confirm("Delete this child item?")) {
      await api.delete(`/navbar/${parent._id}/children/${childId}`);
      fetchItems();
    }
  };

  const changeOrder = (delta) => {
    setFormData((prev) => ({
      ...prev,
      order: Math.max(1, prev.order + delta), // ✅ prevent going below 1
    }));
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="container my-4">
      <h2>Navbar Manager</h2>

      {/* Show available routes for reference */}
      <div className="mb-3 p-3 border rounded bg-light">
        <h5>Available Routes</h5>
        <ul className="mb-0">
          <li>/home → Home Page</li>
          <li>/about → About Page</li>
          <li>/faq → FAQ Page</li>
          <li>/callforpaper → Call For Paper Page</li>
          <li>/committees → Committees Page</li>
          <li>/contact → Contact Page</li>
          <li>/speakers → Speakers Page</li>
          <li>/register → Registration Page</li>

        </ul>
      </div>

      <Button variant="primary" className="mb-3" onClick={handleAdd}>
        Add Navbar Item
      </Button>

      {items.map((item) => (
        <Card key={item._id} className="mb-3">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <strong>
                  {item.order}. {item.title}
                </strong>{" "}
                <br />
                <small className="text-muted">{item.url}</small> <br />
                <span
                  className={`badge ${
                    item.visible ? "bg-success" : "bg-secondary"
                  }`}
                >
                  {item.visible ? "Visible" : "Hidden"}
                </span>
              </div>
              <div>
                <Button
                  variant="warning"
                  size="sm"
                  onClick={() => handleEdit(item)}
                >
                  Edit
                </Button>{" "}
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => deleteItem(item._id)}
                >
                  Delete
                </Button>{" "}
                <Button
                  variant="info"
                  size="sm"
                  onClick={() => handleAddChild(item)}
                >
                  Add Child
                </Button>
              </div>
            </div>

            {/* Children Table */}
            {item.children?.length > 0 && (
              <Table striped bordered hover size="sm" className="mt-3">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Title</th>
                    <th>URL</th>
                    <th>Visible</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {item.children
                    .sort((a, b) => a.order - b.order)
                    .map((child) => (
                      <tr key={child._id}>
                        <td>{child.order}</td>
                        <td>{child.title}</td>
                        <td>{child.url}</td>
                        <td>{child.visible ? "✅" : "❌"}</td>
                        <td>
                          <Button
                            variant="outline-warning"
                            size="sm"
                            onClick={() => handleEditChild(item, child)}
                          >
                            ✏
                          </Button>{" "}
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => deleteChild(item, child._id)}
                          >
                            🗑
                          </Button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </Table>
            )}
          </Card.Body>
        </Card>
      ))}

      {/* Parent Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingItem ? "Edit Navbar Item" : "Add Navbar Item"}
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
              <Form.Label>URL</Form.Label>
              <Form.Control
                value={formData.url}
                onChange={(e) =>
                  setFormData({ ...formData, url: e.target.value })
                }
              />
            </Form.Group>

            {/* ✅ Order with +/- buttons */}
            <Form.Group className="mt-2">
              <Form.Label>Order</Form.Label>
              <div className="d-flex align-items-center gap-2">
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => changeOrder(-1)}
                >
                  ➖
                </Button>
                <span className="px-3">{formData.order}</span>
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => changeOrder(1)}
                >
                  ➕
                </Button>
              </div>
            </Form.Group>

            <Form.Check
              type="switch"
              label="Visible?"
              className="mt-2"
              checked={formData.visible}
              onChange={(e) =>
                setFormData({ ...formData, visible: e.target.checked })
              }
            />
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={saveItem}>
            Save
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Child Modal */}
      <Modal show={showChildModal} onHide={() => setShowChildModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingChild ? "Edit Child Item" : "Add Child Item"}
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
              <Form.Label>URL</Form.Label>
              <Form.Control
                value={formData.url}
                onChange={(e) =>
                  setFormData({ ...formData, url: e.target.value })
                }
              />
            </Form.Group>

            {/* ✅ Order with +/- buttons for children too */}
            <Form.Group className="mt-2">
              <Form.Label>Order</Form.Label>
              <div className="d-flex align-items-center gap-2">
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => changeOrder(-1)}
                >
                  ➖
                </Button>
                <span className="px-3">{formData.order}</span>
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => changeOrder(1)}
                >
                  ➕
                </Button>
              </div>
            </Form.Group>

            <Form.Check
              type="switch"
              label="Visible?"
              className="mt-2"
              checked={formData.visible}
              onChange={(e) =>
                setFormData({ ...formData, visible: e.target.checked })
              }
            />
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowChildModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={saveChild}>
            Save
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default NavbarManager;
