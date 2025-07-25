import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card } from "react-bootstrap";
import axios from "axios";
import {
  FaFacebook,
  FaTwitter,
  FaLinkedin,
  FaInstagram,
} from "react-icons/fa";
import HowToReach from "../components/HowToReach";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [footerData, setFooterData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("/api/footer")
      .then((res) => {
        setFooterData(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch footer data", err);
        setLoading(false);
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form submitted:", formData);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <Container>
          <Row className="justify-content-center text-center">
            <Col lg={8} className="fade-in">
              <h1 className="display-4 fw-bold mb-4">Contact Us</h1>
              <p className="lead">
                Reach out to our team anytime. We’re here to answer your
                questions and help you get the most out of the event.
              </p>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Contact Info from Backend */}
      {!loading && footerData && (
        <section className="py-5 bg-light">
          <Container>
            <Row className="justify-content-center text-center mb-4">
              <Col lg={8}>
                <h2 className="fw-bold">Get in Touch</h2>
                <p className="text-muted">
                  Quick ways to connect, find resources, and stay updated.
                </p>
                <div
                  style={{
                    width: "60px",
                    height: "3px",
                    backgroundColor: "#0d6efd",
                    margin: "10px auto 0",
                    borderRadius: "2px",
                  }}
                ></div>
              </Col>
            </Row>

            <Row className="justify-content-center">
              <Col md={8}>
                <Card className="shadow-sm border-0 p-4 text-center">
                  {/* ✅ Contact Email */}
                  {footerData.contactEmail && (
                    <p className="mb-4">
                      📧{" "}
                      <a
                        href={`https://mail.google.com/mail/?view=cm&fs=1&to=${footerData.contactEmail}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary fw-semibold text-decoration-none"
                      >
                        {footerData.contactEmail}
                      </a>
                    </p>
                  )}

                  {/* ✅ Social Media Links */}
                  {footerData.socialLinks && (
                    <div className="d-flex justify-content-center gap-4 mb-4">
                      {footerData.socialLinks.facebook && (
                        <a
                          href={footerData.socialLinks.facebook}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary"
                        >
                          <FaFacebook size={26} />
                        </a>
                      )}
                      {footerData.socialLinks.twitter && (
                        <a
                          href={footerData.socialLinks.twitter}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary"
                        >
                          <FaTwitter size={26} />
                        </a>
                      )}
                      {footerData.socialLinks.linkedin && (
                        <a
                          href={footerData.socialLinks.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary"
                        >
                          <FaLinkedin size={26} />
                        </a>
                      )}
                      {footerData.socialLinks.instagram && (
                        <a
                          href={footerData.socialLinks.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary"
                        >
                          <FaInstagram size={26} />
                        </a>
                      )}
                    </div>
                  )}

                  {/* ✅ Useful Links if available */}
                  {footerData.usefulLinks?.length > 0 && (
                    <>
                      <h5 className="fw-bold mb-3">Useful Links</h5>
                      <ul className="list-unstyled">
                        {footerData.usefulLinks.map((link, idx) => (
                          <li key={idx} className="mb-2">
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary text-decoration-none"
                            >
                              🔗 {link.label || link.url}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </Card>
              </Col>
            </Row>
          </Container>
        </section>
      )}

      {/* Map Section */}
      <section className="py-5">
        <Container>
          <Row className="justify-content-center">
            <Col lg={10}>
              <Card className="border-0 shadow-sm">
                <Card.Body className="p-0">
                  {/* ✅ NIT Silchar Assam Map */}
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3554.3519929967757!2d92.79268697500001!3d24.7474186!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3751aa02bc8c7a59%3A0x59bb3ad64db1b2e5!2sNational%20Institute%20of%20Technology%20Silchar!5e0!3m2!1sen!2sin!4v1721800000000!5m2!1sen!2sin
"
                    width="100%"
                    height="450"
                    style={{ border: 0 }}
                    allowFullScreen=""
                    loading="lazy"
                    title="NIT Silchar Assam Location"
                  />
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* How to Reach */}
      <HowToReach />
    </div>
  );
};

export default Contact;
