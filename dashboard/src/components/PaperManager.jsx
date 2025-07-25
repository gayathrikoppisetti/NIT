import React, { useState, useEffect } from "react";
import api from "../services/api";

const PaperManager = () => {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);

  // Section form states
  const [sectionForm, setSectionForm] = useState({
    title: "",
    subtitle: "",
    order: 0
  });
  const [editSectionId, setEditSectionId] = useState(null);
  const [editSectionForm, setEditSectionForm] = useState({
    title: "",
    subtitle: "",
    order: 0
  });

  // Paragraph form states
  const [paragraphForm, setParagraphForm] = useState({
    sectionId: "",
    text: "",
    bullets: "",
    buttonText: "",
    buttonLink: "",
    order: 0,
    file: null
  });
  const [editParagraphId, setEditParagraphId] = useState(null);
  const [editParagraphForm, setEditParagraphForm] = useState({
    text: "",
    bullets: "",
    buttonText: "",
    buttonLink: "",
    order: 0,
    file: null
  });

  const [alert, setAlert] = useState({ show: false, message: "", type: "success" });
  const [deleteModal, setDeleteModal] = useState({ 
    show: false, 
    type: "", 
    sectionId: null, 
    paragraphId: null 
  });

  const showMsg = (msg, type = "success") => {
    setAlert({ show: true, message: msg, type });
    setTimeout(() => setAlert({ show: false, message: "", type: "" }), 3000);
  };

  const fetchSections = async () => {
    try {
      setLoading(true);
      const res = await api.get("/paper");
      setSections(res.data);
    } catch (err) {
      console.error(err);
      showMsg("Failed to fetch sections", "danger");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSections();
  }, []);

  // Section Management
  const createSection = async () => {
    if (!sectionForm.title.trim()) {
      return showMsg("Section title is required", "danger");
    }
    try {
      await api.post("/paper", sectionForm);
      setSectionForm({ title: "", subtitle: "", order: 0 });
      fetchSections();
      showMsg("Section created successfully");
    } catch (err) {
      showMsg("Failed to create section", "danger");
    }
  };

  const startEditSection = (section) => {
    setEditSectionId(section._id);
    setEditSectionForm({
      title: section.title,
      subtitle: section.subtitle || "",
      order: section.order || 0
    });
  };

  const saveSection = async () => {
    try {
      await api.put(`/paper/${editSectionId}`, editSectionForm);
      setEditSectionId(null);
      setEditSectionForm({ title: "", subtitle: "", order: 0 });
      fetchSections();
      showMsg("Section updated successfully");
    } catch (err) {
      showMsg("Failed to update section", "danger");
    }
  };

  const deleteSection = async () => {
    try {
      await api.delete(`/paper/${deleteModal.sectionId}`);
      setDeleteModal({ show: false, type: "", sectionId: null, paragraphId: null });
      fetchSections();
      showMsg("Section deleted successfully");
    } catch (err) {
      showMsg("Failed to delete section", "danger");
    }
  };

  // Paragraph Management
  const addParagraph = async () => {
    if (!paragraphForm.sectionId || !paragraphForm.text.trim()) {
      return showMsg("Section and paragraph text are required", "danger");
    }

    try {
      const formData = new FormData();
      formData.append("text", paragraphForm.text);
      formData.append("order", paragraphForm.order.toString());
      
      // Process bullets
      if (paragraphForm.bullets.trim()) {
        const bulletsArray = paragraphForm.bullets.split('\n').filter(b => b.trim());
        bulletsArray.forEach((bullet, index) => {
          formData.append(`bullets[${index}]`, bullet.trim());
        });
      }
      
      // Process button (simplified - just text and link)
      if (paragraphForm.buttonText.trim() && paragraphForm.buttonLink.trim()) {
        formData.append("buttonText", paragraphForm.buttonText);
        formData.append("buttonLink", paragraphForm.buttonLink);
      }

      if (paragraphForm.file) {
        formData.append("image", paragraphForm.file);
      }

      await api.post(`/paper/${paragraphForm.sectionId}/paragraphs`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setParagraphForm({
        sectionId: "", text: "", bullets: "", buttonText: "", buttonLink: "", order: 0, file: null
      });
      fetchSections();
      showMsg("Paragraph added successfully");
    } catch (err) {
      showMsg("Failed to add paragraph", "danger");
    }
  };

  const startEditParagraph = (sectionId, paragraph) => {
    setEditParagraphId(paragraph._id);
    setEditParagraphForm({
      sectionId,
      text: paragraph.text || "",
      bullets: paragraph.bullets ? paragraph.bullets.join('\n') : "",
      buttonText: paragraph.buttonText || "",
      buttonLink: paragraph.buttonLink || "",
      order: paragraph.order || 0,
      file: null
    });
  };

  const saveParagraph = async (sectionId) => {
    try {
      const formData = new FormData();
      formData.append("text", editParagraphForm.text);
      formData.append("order", editParagraphForm.order);
      
      if (editParagraphForm.bullets.trim()) {
        const bulletsArray = editParagraphForm.bullets.split('\n').filter(b => b.trim());
        bulletsArray.forEach((bullet, index) => {
          formData.append(`bullets[${index}]`, bullet.trim());
        });
      }
      
      if (editParagraphForm.buttonText.trim() && editParagraphForm.buttonLink.trim()) {
        formData.append("buttonText", editParagraphForm.buttonText);
        formData.append("buttonLink", editParagraphForm.buttonLink);
      }

      if (editParagraphForm.file) {
        formData.append("image", editParagraphForm.file);
      }

      await api.put(`/paper/${sectionId}/paragraphs/${editParagraphId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setEditParagraphId(null);
      setEditParagraphForm({
        text: "", bullets: "", buttonText: "", buttonLink: "", order: 0, file: null
      });
      fetchSections();
      showMsg("Paragraph updated successfully");
    } catch (err) {
      showMsg("Failed to update paragraph", "danger");
    }
  };

  const deleteParagraph = async () => {
    try {
      await api.delete(`/paper/${deleteModal.sectionId}/paragraphs/${deleteModal.paragraphId}`);
      setDeleteModal({ show: false, type: "", sectionId: null, paragraphId: null });
      fetchSections();
      showMsg("Paragraph deleted successfully");
    } catch (err) {
      showMsg("Failed to delete paragraph", "danger");
    }
  };

  const confirmDelete = (type, sectionId, itemId = null) => {
    if (type === "section") {
      setDeleteModal({ show: true, type: "section", sectionId, paragraphId: null });
    } else if (type === "paragraph") {
      setDeleteModal({ show: true, type: "paragraph", sectionId, paragraphId: itemId });
    }
  };

  if (loading) return <div style={{padding: '20px'}}>Loading...</div>;

  return (
    <div style={{maxWidth: '1200px', margin: '0 auto', padding: '20px'}}>
      <h2>Manage Call For Paper Sections</h2>

      {alert.show && (
        <div style={{
          padding: '10px',
          margin: '10px 0',
          border: '1px solid',
          borderRadius: '4px',
          backgroundColor: alert.type === 'success' ? '#d4edda' : '#f8d7da',
          borderColor: alert.type === 'success' ? '#c3e6cb' : '#f5c6cb',
          color: alert.type === 'success' ? '#155724' : '#721c24'
        }}>
          {alert.message}
        </div>
      )}

      {/* Create New Section */}
      <div style={{border: '1px solid #ddd', padding: '15px', margin: '20px 0', borderRadius: '4px'}}>
        <h4>Create New Section</h4>
        <div style={{display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'end'}}>
          <input
            type="text"
            placeholder="Section Title *"
            value={sectionForm.title}
            onChange={(e) => setSectionForm({ ...sectionForm, title: e.target.value })}
            style={{padding: '8px', border: '1px solid #ccc', borderRadius: '4px', minWidth: '200px'}}
          />
          <input
            type="text"
            placeholder="Section Subtitle"
            value={sectionForm.subtitle}
            onChange={(e) => setSectionForm({ ...sectionForm, subtitle: e.target.value })}
            style={{padding: '8px', border: '1px solid #ccc', borderRadius: '4px', minWidth: '200px'}}
          />
          <input
            type="number"
            placeholder="Order"
            value={sectionForm.order}
            onChange={(e) => setSectionForm({ ...sectionForm, order: parseInt(e.target.value) || 0 })}
            style={{padding: '8px', border: '1px solid #ccc', borderRadius: '4px', width: '80px'}}
          />
          <button 
            onClick={createSection}
            style={{padding: '8px 16px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
          >
            Create Section
          </button>
        </div>
      </div>

      {/* Add Paragraph */}
      <div style={{border: '1px solid #ddd', padding: '15px', margin: '20px 0', borderRadius: '4px'}}>
        <h4>Add New Paragraph</h4>
        <div style={{display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '10px'}}>
          <select
            value={paragraphForm.sectionId}
            onChange={(e) => setParagraphForm({ ...paragraphForm, sectionId: e.target.value })}
            style={{padding: '8px', border: '1px solid #ccc', borderRadius: '4px', minWidth: '200px'}}
          >
            <option value="">Select Section *</option>
            {sections.map(section => (
              <option key={section._id} value={section._id}>{section.title}</option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Order"
            value={paragraphForm.order}
            onChange={(e) => setParagraphForm({ ...paragraphForm, order: parseInt(e.target.value) || 0 })}
            style={{padding: '8px', border: '1px solid #ccc', borderRadius: '4px', width: '80px'}}
          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setParagraphForm({ ...paragraphForm, file: e.target.files[0] })}
            style={{padding: '8px', border: '1px solid #ccc', borderRadius: '4px', minWidth: '150px'}}
          />
        </div>
        
        <textarea
          placeholder="Paragraph Text *"
          value={paragraphForm.text}
          onChange={(e) => setParagraphForm({ ...paragraphForm, text: e.target.value })}
          style={{width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', marginBottom: '10px', minHeight: '60px'}}
        />
        
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '10px'}}>
          <textarea
            placeholder="Bullets (one per line)"
            value={paragraphForm.bullets}
            onChange={(e) => setParagraphForm({ ...paragraphForm, bullets: e.target.value })}
            style={{padding: '8px', border: '1px solid #ccc', borderRadius: '4px', minHeight: '60px'}}
          />
          <input
            type="text"
            placeholder="Button Text"
            value={paragraphForm.buttonText}
            onChange={(e) => setParagraphForm({ ...paragraphForm, buttonText: e.target.value })}
            style={{padding: '8px', border: '1px solid #ccc', borderRadius: '4px'}}
          />
          <input
            type="url"
            placeholder="Button Link (https://...)"
            value={paragraphForm.buttonLink}
            onChange={(e) => setParagraphForm({ ...paragraphForm, buttonLink: e.target.value })}
            style={{padding: '8px', border: '1px solid #ccc', borderRadius: '4px'}}
          />
        </div>
        
        <button 
          onClick={addParagraph}
          style={{padding: '8px 16px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
        >
          Add Paragraph
        </button>
      </div>

      {/* Existing Sections */}
      <h4>Existing Sections</h4>
      {sections.length === 0 ? (
        <div style={{padding: '20px', backgroundColor: '#f8f9fa', border: '1px solid #dee2e6', borderRadius: '4px', margin: '10px 0'}}>
          No sections found. Create your first section above.
        </div>
      ) : (
        sections.map((section) => (
          <div key={section._id} style={{border: '1px solid #ddd', margin: '20px 0', borderRadius: '4px'}}>
            <div style={{backgroundColor: '#f8f9fa', padding: '15px', borderBottom: '1px solid #ddd'}}>
              {editSectionId === section._id ? (
                <div style={{display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center'}}>
                  <input
                    placeholder="Section Title"
                    value={editSectionForm.title}
                    onChange={(e) => setEditSectionForm({ ...editSectionForm, title: e.target.value })}
                    style={{padding: '8px', border: '1px solid #ccc', borderRadius: '4px', minWidth: '200px'}}
                  />
                  <input
                    placeholder="Section Subtitle"
                    value={editSectionForm.subtitle}
                    onChange={(e) => setEditSectionForm({ ...editSectionForm, subtitle: e.target.value })}
                    style={{padding: '8px', border: '1px solid #ccc', borderRadius: '4px', minWidth: '200px'}}
                  />
                  <input
                    type="number"
                    placeholder="Order"
                    value={editSectionForm.order}
                    onChange={(e) => setEditSectionForm({ ...editSectionForm, order: parseInt(e.target.value) || 0 })}
                    style={{padding: '8px', border: '1px solid #ccc', borderRadius: '4px', width: '80px'}}
                  />
                  <button 
                    onClick={saveSection}
                    style={{padding: '6px 12px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
                  >
                    Save
                  </button>
                  <button 
                    onClick={() => {
                      setEditSectionId(null);
                      setEditSectionForm({ title: "", subtitle: "", order: 0 });
                    }}
                    style={{padding: '6px 12px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap'}}>
                  <div>
                    <h5 style={{margin: '0 0 5px 0'}}>{section.title}</h5>
                    {section.subtitle && <p style={{margin: '0 0 5px 0', color: '#6c757d'}}>{section.subtitle}</p>}
                    <small style={{color: '#6c757d'}}>Order: {section.order}</small>
                  </div>
                  <div style={{display: 'flex', gap: '5px'}}>
                    <button 
                      onClick={() => startEditSection(section)}
                      style={{padding: '6px 12px', backgroundColor: '#ffc107', color: 'black', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
                    >
                      Edit Section
                    </button>
                    <button 
                      onClick={() => confirmDelete("section", section._id)}
                      style={{padding: '6px 12px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
                    >
                      Delete Section
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            <div style={{padding: '15px'}}>
              {/* Paragraphs */}
              <h6>Paragraphs ({section.paragraphs?.length || 0})</h6>
              {section.paragraphs && section.paragraphs.length > 0 ? (
                section.paragraphs
                  .sort((a, b) => (a.order || 0) - (b.order || 0))
                  .map((paragraph) => (
                    <div key={paragraph._id} style={{border: '1px solid #e9ecef', padding: '15px', margin: '10px 0', borderRadius: '4px'}}>
                      {editParagraphId === paragraph._id ? (
                        <div>
                          <div style={{display: 'flex', gap: '10px', marginBottom: '10px', flexWrap: 'wrap'}}>
                            <input
                              type="number"
                              placeholder="Order"
                              value={editParagraphForm.order}
                              onChange={(e) => setEditParagraphForm({ ...editParagraphForm, order: parseInt(e.target.value) || 0 })}
                              style={{padding: '8px', border: '1px solid #ccc', borderRadius: '4px', width: '100px'}}
                            />
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => setEditParagraphForm({ ...editParagraphForm, file: e.target.files[0] })}
                              style={{padding: '8px', border: '1px solid #ccc', borderRadius: '4px', minWidth: '150px'}}
                            />
                          </div>
                          
                          <textarea
                            placeholder="Paragraph Text"
                            value={editParagraphForm.text}
                            onChange={(e) => setEditParagraphForm({ ...editParagraphForm, text: e.target.value })}
                            style={{width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', marginBottom: '10px', minHeight: '60px'}}
                          />
                          
                          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '10px'}}>
                            <textarea
                              placeholder="Bullets (one per line)"
                              value={editParagraphForm.bullets}
                              onChange={(e) => setEditParagraphForm({ ...editParagraphForm, bullets: e.target.value })}
                              style={{padding: '8px', border: '1px solid #ccc', borderRadius: '4px', minHeight: '60px'}}
                            />
                            <input
                              type="text"
                              placeholder="Button Text"
                              value={editParagraphForm.buttonText}
                              onChange={(e) => setEditParagraphForm({ ...editParagraphForm, buttonText: e.target.value })}
                              style={{padding: '8px', border: '1px solid #ccc', borderRadius: '4px'}}
                            />
                            <input
                              type="url"
                              placeholder="Button Link"
                              value={editParagraphForm.buttonLink}
                              onChange={(e) => setEditParagraphForm({ ...editParagraphForm, buttonLink: e.target.value })}
                              style={{padding: '8px', border: '1px solid #ccc', borderRadius: '4px'}}
                            />
                          </div>
                          
                          <button 
                            onClick={() => saveParagraph(section._id)}
                            style={{padding: '8px 16px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '10px'}}
                          >
                            Save
                          </button>
                          <button 
                            onClick={() => {
                              setEditParagraphId(null);
                              setEditParagraphForm({
                                text: "", bullets: "", buttonText: "", buttonLink: "", order: 0, file: null
                              });
                            }}
                            style={{padding: '8px 16px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div style={{display: 'flex'}}>
                          {paragraph.imageUrl && (
                            <img
                              src={paragraph.imageUrl}
                              alt="Paragraph"
                              style={{ width: "100px", height: "100px", objectFit: "cover", borderRadius: '4px', marginRight: '15px' }}
                            />
                          )}
                          <div style={{flex: 1}}>
                            <p><strong>Text:</strong> {paragraph.text}</p>
                            {paragraph.bullets && paragraph.bullets.length > 0 && (
                              <div>
                                <strong>Bullets:</strong>
                                <ul>
                                  {paragraph.bullets.map((bullet, idx) => (
                                    <li key={idx}>{bullet}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {paragraph.buttonText && paragraph.buttonLink && (
                              <div style={{margin: '10px 0'}}>
                                <strong>Button:</strong>
                                <a 
                                  href={paragraph.buttonLink} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  style={{
                                    marginLeft: '10px',
                                    padding: '6px 12px',
                                    backgroundColor: '#007bff',
                                    color: 'white',
                                    textDecoration: 'none',
                                    borderRadius: '4px',
                                    display: 'inline-block'
                                  }}
                                >
                                  {paragraph.buttonText}
                                </a>
                              </div>
                            )}
                            <div style={{color: '#6c757d', fontSize: '14px', marginTop: '10px'}}>Order: {paragraph.order || 0}</div>
                            <div style={{marginTop: '10px'}}>
                              <button 
                                onClick={() => startEditParagraph(section._id, paragraph)}
                                style={{padding: '6px 12px', backgroundColor: '#ffc107', color: 'black', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '10px'}}
                              >
                                Edit
                              </button>
                              <button 
                                onClick={() => confirmDelete("paragraph", section._id, paragraph._id)}
                                style={{padding: '6px 12px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
              ) : (
                <p style={{color: '#6c757d', fontStyle: 'italic'}}>No paragraphs in this section yet.</p>
              )}
            </div>
          </div>
        ))
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          width: '100%', 
          height: '100%', 
          backgroundColor: 'rgba(0,0,0,0.5)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '8px',
            maxWidth: '400px',
            width: '90%'
          }}>
            <h5 style={{color: '#dc3545', marginTop: 0}}>
              Confirm {deleteModal.type === "section" ? "Section" : "Paragraph"} Delete
            </h5>
            <p>Are you sure you want to delete this {deleteModal.type}?</p>
            {deleteModal.type === "section" && (
              <p style={{color: '#dc3545', fontSize: '14px'}}>
                <strong>Warning:</strong> This will also delete all paragraphs and images in this section!
              </p>
            )}
            <p style={{color: '#dc3545', fontSize: '14px'}}>This action cannot be undone!</p>
            <div style={{display: 'flex', gap: '10px', justifyContent: 'flex-end'}}>
              <button
                onClick={() => setDeleteModal({ show: false, type: "", sectionId: null, paragraphId: null })}
                style={{padding: '8px 16px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
              >
                Cancel
              </button>
              <button
                onClick={deleteModal.type === "section" ? deleteSection : deleteParagraph}
                style={{padding: '8px 16px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaperManager;