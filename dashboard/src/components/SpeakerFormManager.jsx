import { useState } from "react";
import api from "../services/api";

const SpeakerForm = ({ fetchSpeakers }) => {
  const [form, setForm] = useState({
    name: "",
    title: "",
    bio: "",
    blog: "",
    blogVisible: true,
    order: "",
    image: null,
  });

  const handleUpload = async () => {
    // ✅ Basic validation
    if (!form.name || !form.title || !form.bio) {
      alert("❌ Name, Title & Bio are required");
      return;
    }

    const formData = new FormData();
    if (form.image) formData.append("image", form.image); // optional image
    formData.append("name", form.name);
    formData.append("title", form.title);
    formData.append("bio", form.bio);
    formData.append("blog", form.blog);
    formData.append("blogVisible", form.blogVisible);
    if (form.order) formData.append("order", form.order);

    try {
      // ✅ Create speaker
      await api.post("/speakers", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // ✅ Refresh list in parent
      fetchSpeakers();

      // ✅ Reset form fields
      setForm({
        name: "",
        title: "",
        bio: "",
        blog: "",
        blogVisible: true,
        order: "",
        image: null,
      });

      // ✅ Clear file input manually (fix for Vite)
      const imgInput = document.querySelector("#speakerImage");
      if (imgInput) imgInput.value = "";

      alert("✅ Speaker added successfully!");
    } catch (err) {
      alert(err.response?.data?.error || "❌ Upload failed");
    }
  };

  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body">
        <h5 className="card-title">➕ Add New Speaker</h5>

        {/* Name */}
        <div className="mb-2">
          <label className="form-label">Name</label>
          <input
            type="text"
            className="form-control"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Speaker Name"
          />
        </div>

        {/* Title */}
        <div className="mb-2">
          <label className="form-label">Title</label>
          <input
            type="text"
            className="form-control"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Speaker Title/Position"
          />
        </div>

        {/* Bio */}
        <div className="mb-2">
          <label className="form-label">Bio</label>
          <textarea
            className="form-control"
            rows="3"
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Short speaker bio..."
          />
        </div>

        {/* Blog */}
        <div className="mb-2">
          <label className="form-label">Blog Link (Optional)</label>
          <input
            type="text"
            className="form-control"
            value={form.blog}
            onChange={(e) => setForm({ ...form, blog: e.target.value })}
            placeholder="https://speaker-blog-link.com"
          />
        </div>

        {/* Blog Visibility */}
        <div className="form-check mb-2">
          <input
            className="form-check-input"
            type="checkbox"
            checked={form.blogVisible}
            onChange={(e) =>
              setForm({ ...form, blogVisible: e.target.checked })
            }
            id="blogVisibleAdd"
          />
          <label className="form-check-label" htmlFor="blogVisibleAdd">
            Show Blog Link
          </label>
        </div>

        {/* Order */}
        <div className="mb-2">
          <label className="form-label">Order (Optional)</label>
          <input
            type="number"
            className="form-control"
            placeholder="Auto if empty"
            value={form.order}
            onChange={(e) => setForm({ ...form, order: e.target.value })}
          />
          <small className="text-muted">
            Lower numbers appear first. Leave blank to auto-assign next order.
          </small>
        </div>

        {/* Speaker Image */}
        <div className="mb-2">
          <label className="form-label">Speaker Image (Optional)</label>
          <input
            id="speakerImage"
            type="file"
            accept="image/*"
            className="form-control"
            onChange={(e) => setForm({ ...form, image: e.target.files[0] })}
          />
        </div>

        {/* Submit */}
        <button className="btn btn-primary mt-2" onClick={handleUpload}>
          ➕ Add Speaker
        </button>
      </div>
    </div>
  );
};

export default SpeakerForm;
