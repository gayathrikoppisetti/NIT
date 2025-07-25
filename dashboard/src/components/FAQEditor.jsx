import React, { useState, useEffect } from "react";
import { Container, Table, Button, Form, Row, Col } from "react-bootstrap";
import axios from "axios";

const FaqEditor = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ FAQ Form State
  const [faqForm, setFaqForm] = useState({
    _id: null,
    question: "",
    answer: "",
    link: "",
    linkText: "",
  });

  // ✅ Fetch FAQs from backend
  const fetchFaqs = async () => {
    try {
      const res = await axios.get("/api/faqs");
      setFaqs(res.data);
    } catch (err) {
      console.error("Failed to load FAQs", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchFaqs();
  }, []);

  // ✅ Handle form input change
  const handleChange = (e) => {
    setFaqForm({ ...faqForm, [e.target.name]: e.target.value });
  };

  // ✅ Save FAQ (Create or Update)
  const saveFaq = async (e) => {
    e.preventDefault();

    try {
      if (faqForm._id) {
        // Update existing FAQ
        await axios.put(`/api/faqs/${faqForm._id}`, faqForm);
      } else {
        // Create new FAQ
        await axios.post("/api/faqs", faqForm);
      }

      // Reset form after saving
      setFaqForm({ _id: null, question: "", answer: "", link: "", linkText: "" });
      fetchFaqs();
    } catch (err) {
      alert("Failed to save FAQ");
    }
  };

  // ✅ Edit FAQ (populate form)
  const editFaq = (faq) => {
    setFaqForm({ ...faq });
    window.scrollTo({ top: 0, behavior: "smooth" }); // scroll to form
  };

  // ✅ Delete FAQ
  const deleteFaq = async (id) => {
    if (!window.confirm("Are you sure you want to delete this FAQ?")) return;
    await axios.delete(`/api/faqs/${id}`);
    fetchFaqs();
  };

  if (loading) return <p>Loading FAQs...</p>;

  return (
    <Container className="py-4">
      <h2 className="mb-4">📋 Manage FAQs</h2>

      {/* ✅ FAQ Add/Edit Form */}
      <Form onSubmit={saveFaq} className="mb-4 p-3 border rounded bg-light shadow-sm">
        <Row>
          <Col md={6} className="mb-3">
            <Form.Label>Question</Form.Label>
            <Form.Control
              type="text"
              name="question"
              placeholder="Enter the FAQ question"
              value={faqForm.question}
              onChange={handleChange}
              required
            />
          </Col>
          <Col md={6} className="mb-3">
            <Form.Label>Answer</Form.Label>
            <Form.Control
              type="text"
              name="answer"
              placeholder="Enter the FAQ answer"
              value={faqForm.answer}
              onChange={handleChange}
              required
            />
          </Col>
        </Row>

        <Row>
          <Col md={6} className="mb-3">
            <Form.Label>Optional Link</Form.Label>
            <Form.Control
              type="url"
              name="link"
              placeholder="https://example.com"
              value={faqForm.link}
              onChange={handleChange}
            />
          </Col>
          <Col md={6} className="mb-3">
            <Form.Label>Link Text</Form.Label>
            <Form.Control
              type="text"
              name="linkText"
              placeholder="e.g. VISA Requirements"
              value={faqForm.linkText}
              onChange={handleChange}
            />
          </Col>
        </Row>

        <div className="text-end">
          <Button type="submit" variant="success">
            {faqForm._id ? "✅ Update FAQ" : "➕ Add FAQ"}
          </Button>{" "}
          {faqForm._id && (
            <Button
              variant="secondary"
              onClick={() =>
                setFaqForm({ _id: null, question: "", answer: "", link: "", linkText: "" })
              }
            >
              Cancel Edit
            </Button>
          )}
        </div>
      </Form>

      {/* ✅ FAQ Table */}
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Question</th>
            <th>Answer</th>
            <th>Link</th>
            <th>Link Text</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {faqs.map((faq) => (
            <tr key={faq._id}>
              <td>{faq.question}</td>
              <td>{faq.answer}</td>
              <td>
                {faq.link ? (
                  <a href={faq.link} target="_blank" rel="noreferrer">
                    {faq.link}
                  </a>
                ) : (
                  "-"
                )}
              </td>
              <td>{faq.linkText || "-"}</td>
              <td>
                <Button size="sm" variant="outline-secondary" onClick={() => editFaq(faq)}>
                  Edit
                </Button>{" "}
                <Button size="sm" variant="outline-danger" onClick={() => deleteFaq(faq._id)}>
                  Delete
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
};

export default FaqEditor;
