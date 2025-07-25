import React, { useState, useEffect } from "react";
import api from "../services/api";

const CommitteeManager = () => {
  const [committees, setCommittees] = useState([]);
  const [newCommittee, setNewCommittee] = useState({
    sectionTitle: "",
    sectionDescription: "",
    cardTitle: "",
    roles: [], // array of { memberRole, bullets[] }
  });

  const [alert, setAlert] = useState({ show: false, message: "", type: "success" });

  const [editId, setEditId] = useState(null);
  const [editCommittee, setEditCommittee] = useState(null);

  const [deleteModal, setDeleteModal] = useState({ show: false, committeeId: null });

  const showMsg = (msg, type = "success") => {
    setAlert({ show: true, message: msg, type });
    setTimeout(() => setAlert({ show: false, message: "", type: "" }), 3000);
  };

  // ✅ Fetch all committees
  const fetchCommittees = async () => {
    try {
      const res = await api.get("/committee");
      setCommittees(res.data);
    } catch (err) {
      console.error(err);
      showMsg("Failed to fetch committees", "danger");
    }
  };

  useEffect(() => {
    fetchCommittees();
  }, []);

  // ✅ Sanitize roles & bullets (remove empty)
  const sanitizeCommittee = (committee) => {
    return {
      ...committee,
      roles: committee.roles
        .map((role) => ({
          ...role,
          bullets: role.bullets.filter((b) => b.trim() !== ""), // remove empty bullets
        }))
        .filter(
          (role) => role.memberRole.trim() !== "" || role.bullets.length > 0
        ), // remove empty roles
    };
  };

  // ✅ Create new committee section
  const createCommittee = async () => {
    if (!newCommittee.cardTitle.trim()) {
      return showMsg("Card title is required", "danger");
    }

    const cleanCommittee = sanitizeCommittee(newCommittee);

    try {
      const res = await api.post("/committee", cleanCommittee);
      setCommittees([...committees, res.data]);
      setNewCommittee({
        sectionTitle: "",
        sectionDescription: "",
        cardTitle: "",
        roles: [],
      });
      showMsg("Committee card created");
    } catch (err) {
      console.error(err);
      showMsg("Failed to create committee", "danger");
    }
  };

  // ✅ Start editing committee
  const startEdit = (committee) => {
    setEditId(committee._id);
    setEditCommittee(JSON.parse(JSON.stringify(committee))); // deep clone
  };

  // ✅ Cancel editing
  const cancelEdit = () => {
    setEditId(null);
    setEditCommittee(null);
  };

  // ✅ Save edited committee
  const saveEdit = async () => {
    const cleanEdit = sanitizeCommittee(editCommittee);

    if (!cleanEdit.cardTitle.trim()) {
      return showMsg("Card title is required", "danger");
    }

    try {
      const res = await api.put(`/committee/${editId}`, cleanEdit);
      setCommittees((prev) =>
        prev.map((c) => (c._id === editId ? res.data : c))
      );
      cancelEdit();
      showMsg("Committee updated");
    } catch (err) {
      console.error(err);
      showMsg("Failed to update committee", "danger");
    }
  };

  // ✅ Confirm delete modal
  const confirmDelete = (committeeId) => {
    setDeleteModal({ show: true, committeeId });
  };

  // ✅ Handle confirmed delete
  const handleDeleteConfirmed = async () => {
    try {
      await api.delete(`/committee/${deleteModal.committeeId}`);
      setCommittees((prev) =>
        prev.filter((c) => c._id !== deleteModal.committeeId)
      );
      setDeleteModal({ show: false, committeeId: null });
      showMsg("Committee deleted");
    } catch (err) {
      console.error(err);
      showMsg("Delete failed", "danger");
    }
  };

  // ✅ Add new role inside committee
  const addRole = (targetCommittee, isEdit = false) => {
    const roleObj = { memberRole: "", bullets: [] };
    if (isEdit) {
      setEditCommittee({
        ...editCommittee,
        roles: [...editCommittee.roles, roleObj],
      });
    } else {
      setNewCommittee({
        ...newCommittee,
        roles: [...newCommittee.roles, roleObj],
      });
    }
  };

  // ✅ Add bullet to a role
  const addBullet = (roleIndex, isEdit = false) => {
    if (isEdit) {
      const updatedRoles = [...editCommittee.roles];
      updatedRoles[roleIndex].bullets.push("");
      setEditCommittee({ ...editCommittee, roles: updatedRoles });
    } else {
      const updatedRoles = [...newCommittee.roles];
      updatedRoles[roleIndex].bullets.push("");
      setNewCommittee({ ...newCommittee, roles: updatedRoles });
    }
  };

  // ✅ Update role/bullet text
  const updateRoleField = (roleIndex, field, value, isEdit = false) => {
    if (isEdit) {
      const updatedRoles = [...editCommittee.roles];
      updatedRoles[roleIndex][field] = value;
      setEditCommittee({ ...editCommittee, roles: updatedRoles });
    } else {
      const updatedRoles = [...newCommittee.roles];
      updatedRoles[roleIndex][field] = value;
      setNewCommittee({ ...newCommittee, roles: updatedRoles });
    }
  };

  const updateBullet = (roleIndex, bulletIndex, value, isEdit = false) => {
    if (isEdit) {
      const updatedRoles = [...editCommittee.roles];
      updatedRoles[roleIndex].bullets[bulletIndex] = value;
      setEditCommittee({ ...editCommittee, roles: updatedRoles });
    } else {
      const updatedRoles = [...newCommittee.roles];
      updatedRoles[roleIndex].bullets[bulletIndex] = value;
      setNewCommittee({ ...newCommittee, roles: updatedRoles });
    }
  };

  return (
    <div className="container py-4">
      <h2>Manage Committees</h2>

      {alert.show && (
        <div className={`alert alert-${alert.type}`}>{alert.message}</div>
      )}

      {/* CREATE NEW COMMITTEE */}
      <div className="card p-3 mb-4">
        <h4>Create New Committee Card</h4>
        <input
          className="form-control mb-2"
          placeholder="(Optional) Section Title"
          value={newCommittee.sectionTitle}
          onChange={(e) =>
            setNewCommittee({ ...newCommittee, sectionTitle: e.target.value })
          }
        />
        <input
          className="form-control mb-2"
          placeholder="(Optional) Section Description"
          value={newCommittee.sectionDescription}
          onChange={(e) =>
            setNewCommittee({
              ...newCommittee,
              sectionDescription: e.target.value,
            })
          }
        />
        <input
          className="form-control mb-2"
          placeholder="Card Title (Required)"
          value={newCommittee.cardTitle}
          onChange={(e) =>
            setNewCommittee({ ...newCommittee, cardTitle: e.target.value })
          }
        />

        {/* Roles inside new committee */}
        <h6>Roles</h6>
        {newCommittee.roles.map((role, rIndex) => (
          <div key={rIndex} className="border p-2 mb-2">
            <input
              className="form-control mb-1"
              placeholder="Role Name (e.g. Publicity Chairs)"
              value={role.memberRole}
              onChange={(e) =>
                updateRoleField(rIndex, "memberRole", e.target.value)
              }
            />
            {role.bullets.map((bullet, bIndex) => (
              <input
                key={bIndex}
                className="form-control mb-1"
                placeholder="Member name"
                value={bullet}
                onChange={(e) =>
                  updateBullet(rIndex, bIndex, e.target.value)
                }
              />
            ))}
            <button
              className="btn btn-sm btn-outline-primary"
              onClick={() => addBullet(rIndex)}
            >
              + Add Member
            </button>
          </div>
        ))}

        <button
          className="btn btn-secondary mb-2"
          onClick={() => addRole(newCommittee)}
        >
          + Add Role
        </button>

        <button className="btn btn-primary" onClick={createCommittee}>
          Save Committee
        </button>
      </div>

      {/* EXISTING COMMITTEES */}
      <h4>Existing Committees</h4>
      {committees.map((committee) => {
        const isEditing = editId === committee._id;
        const data = isEditing ? editCommittee : committee;

        return (
          <div key={committee._id} className="card p-3 mb-3">
            {isEditing ? (
              <>
                <input
                  className="form-control mb-2"
                  placeholder="(Optional) Section Title"
                  value={data.sectionTitle}
                  onChange={(e) =>
                    setEditCommittee({
                      ...editCommittee,
                      sectionTitle: e.target.value,
                    })
                  }
                />
                <input
                  className="form-control mb-2"
                  placeholder="(Optional) Section Description"
                  value={data.sectionDescription}
                  onChange={(e) =>
                    setEditCommittee({
                      ...editCommittee,
                      sectionDescription: e.target.value,
                    })
                  }
                />
                <input
                  className="form-control mb-2"
                  placeholder="Card Title (Required)"
                  value={data.cardTitle}
                  onChange={(e) =>
                    setEditCommittee({
                      ...editCommittee,
                      cardTitle: e.target.value,
                    })
                  }
                />

                {data.roles.map((role, rIndex) => (
                  <div key={rIndex} className="border p-2 mb-2">
                    <input
                      className="form-control mb-1"
                      value={role.memberRole}
                      onChange={(e) =>
                        updateRoleField(
                          rIndex,
                          "memberRole",
                          e.target.value,
                          true
                        )
                      }
                    />
                    {role.bullets.map((bullet, bIndex) => (
                      <input
                        key={bIndex}
                        className="form-control mb-1"
                        value={bullet}
                        onChange={(e) =>
                          updateBullet(rIndex, bIndex, e.target.value, true)
                        }
                      />
                    ))}
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => addBullet(rIndex, true)}
                    >
                      + Add Member
                    </button>
                  </div>
                ))}

                <button
                  className="btn btn-secondary mb-2"
                  onClick={() => addRole(data, true)}
                >
                  + Add Role
                </button>

                <div>
                  <button className="btn btn-success me-2" onClick={saveEdit}>
                    Save
                  </button>
                  <button className="btn btn-secondary" onClick={cancelEdit}>
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Show section title only if present */}
                {committee.sectionTitle?.trim() && (
                  <h5>{committee.sectionTitle}</h5>
                )}
                {committee.sectionDescription?.trim() && (
                  <p>{committee.sectionDescription}</p>
                )}
                <strong>{committee.cardTitle}</strong>

                {committee.roles.map((role, rIndex) => {
                  const cleanBullets = role.bullets.filter(
                    (b) => b.trim() !== ""
                  );
                  if (!role.memberRole.trim() && cleanBullets.length === 0)
                    return null;

                  return (
                    <div key={rIndex} className="mt-2">
                      {role.memberRole.trim() && (
                        <strong>{role.memberRole}</strong>
                      )}
                      {cleanBullets.length > 0 && (
                        <ul>
                          {cleanBullets.map((m, i) => (
                            <li key={i}>{m}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}

                <div className="mt-2">
                  <button
                    className="btn btn-warning btn-sm me-2"
                    onClick={() => startEdit(committee)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => confirmDelete(committee._id)}
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        );
      })}

      {/* DELETE CONFIRM MODAL */}
      {deleteModal.show && (
        <div
          className="modal fade show"
          style={{ display: "block", background: "rgba(0,0,0,0.4)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title text-danger">
                  Confirm Committee Delete
                </h5>
                <button
                  className="btn-close"
                  onClick={() =>
                    setDeleteModal({ show: false, committeeId: null })
                  }
                ></button>
              </div>
              <div className="modal-body">
                Are you sure you want to delete this{" "}
                <strong>committee card</strong>?
                <br />
                <span className="text-danger">This action cannot be undone!</span>
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() =>
                    setDeleteModal({ show: false, committeeId: null })
                  }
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

export default CommitteeManager;
