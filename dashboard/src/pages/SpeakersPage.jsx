import { useState, useEffect } from "react";
import api from "../services/api";
import SpeakerForm from "../components/SpeakerFormManager";
import SpeakerList from "../components/SpeakerListManager";

const SpeakerManager = () => {
  const [speakers, setSpeakers] = useState([]);

  const fetchSpeakers = async () => {
    try {
      const res = await api.get("/speakers");
      setSpeakers(res.data.sort((a, b) => a.order - b.order));
    } catch {
      alert("Failed to fetch speakers");
    }
  };

  useEffect(() => {
    fetchSpeakers();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this speaker?")) return;
    try {
      await api.delete(`/speakers/${id}`);
      fetchSpeakers();
    } catch {
      alert("Failed to delete speaker");
    }
  };

  const toggleBlog = async (id) => {
    try {
      await api.patch(`/speakers/${id}/toggle-blog`);
      fetchSpeakers();
    } catch {
      alert("Failed to toggle blog");
    }
  };

  return (
    <div className="container my-4">
      <h2 className="mb-3">🎤 Manage Speakers</h2>

      {/* ✅ Add New Speaker */}
      <SpeakerForm fetchSpeakers={fetchSpeakers} />

      {/* ✅ Speaker List with Edit/Delete */}
      <SpeakerList
        speakers={speakers}
        fetchSpeakers={fetchSpeakers}
        onDelete={handleDelete}
        onToggleBlog={toggleBlog}
      />
    </div>
  );
};

export default SpeakerManager;
