import React, { useEffect, useState } from "react";
import { Container, Row, Col, Button } from "react-bootstrap";
import api from "../services/api";

const AboutPage = () => {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAboutSections = async () => {
    try {
      const res = await api.get("/about");
      const sorted = res.data.sort((a, b) => a.order - b.order);
      setSections(sorted);
    } catch (err) {
      console.error("Error fetching about sections:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAboutSections();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <h4 className="fw-semibold text-secondary">Loading About Page...</h4>
      </div>
    );
  }

  return (
    <div className="about-page">
      {sections.map((section, index) => {
        const isOdd = section.order % 2 !== 0;

        return (
          <div
            key={section._id}
            className={`about-section py-5 fade show ${isOdd ? "bg-light" : "bg-white"}`}
            style={{ transition: "opacity 0.6s ease-in-out" }}
          >
            <Container>
              {/* ✅ Section Title */}
              <div className="text-center mb-4">
                <h2 className="fw-bold">{section.title}</h2>
                {section.subtitle && (
                  <p className="text-muted small">{section.subtitle}</p>
                )}
                <div
                  style={{
                    width: "60px",
                    height: "3px",
                    backgroundColor: "#0d6efd",
                    margin: "10px auto 0",
                    borderRadius: "2px",
                  }}
                ></div>
              </div>

              {/* ✅ Swapped: Odd → Alternating | Even → Card */}
              {isOdd ? (
                <EvenSectionLayout section={section} /> // Alternating layout
              ) : (
                <OddSectionLayout section={section} /> // Card style
              )}
            </Container>
          </div>
        );
      })}
    </div>
  );
};

export default AboutPage;

/* ---------------------------------------------------
 ✅ Card Style Layout (for EVEN sections)
--------------------------------------------------- */
const OddSectionLayout = ({ section }) => {
  return (
    <>
      {section.paragraphs.map((para, idx) => (
        <Row key={idx} className="justify-content-center fade show" style={{ transition: "opacity 0.6s ease-in-out" }}>
          <Col md={10} lg={8}>
            <div
              className="shadow-sm p-4 mb-4 bg-white rounded text-center"
              style={{ transition: "all 0.3s ease" }}
            >
              {para.imageUrl && (
                <div className="mb-3">
                  <img
                    src={para.imageUrl}
                    alt="about"
                    className="img-fluid rounded"
                    style={{
                      transition: "transform 0.3s ease",
                      cursor: "pointer",
                    }}
                    onMouseOver={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
                    onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
                  />
                </div>
              )}
              <ParagraphContent para={para} />
            </div>
          </Col>
        </Row>
      ))}
    </>
  );
};

/* ---------------------------------------------------
 ✅ Alternating Layout (for ODD sections)
--------------------------------------------------- */
const EvenSectionLayout = ({ section }) => {
  return (
    <>
      {section.paragraphs.map((para, idx) => (
        <Row
          key={idx}
          className="align-items-center my-5 flex-md-row-reverse fade show"
          style={{ transition: "opacity 0.6s ease-in-out" }}
        >
          {/* ✅ Image on Right */}
          {para.imageUrl && (
            <Col md={5} className="mb-3 mb-md-0 text-center">
              <img
                src={para.imageUrl}
                alt="about"
                className="img-fluid rounded shadow-sm"
                style={{
                  transition: "transform 0.3s ease",
                  cursor: "pointer",
                }}
                onMouseOver={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
                onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
              />
            </Col>
          )}

          {/* ✅ Text on Left */}
          <Col md={para.imageUrl ? 7 : 12}>
            <ParagraphContent para={para} />
          </Col>
        </Row>
      ))}
    </>
  );
};

/* ---------------------------------------------------
 ✅ Paragraph Content (Justified + Fade)
--------------------------------------------------- */
const ParagraphContent = ({ para }) => {
  return (
    <div className="fade show" style={{ transition: "opacity 0.6s ease-in-out" }}>
      {para.text && (
        <p
          className="lead"
          style={{
            fontSize: "1.05rem",
            lineHeight: "1.6",
            color: "#444",
            textAlign: "justify",  // ✅ JUSTIFIED text
          }}
        >
          {para.text}
        </p>
      )}

      {para.bullets?.length > 0 && (
        <ul className="ps-3" style={{ textAlign: "justify" }}>
          {para.bullets.map((bullet, i) => (
            <li key={i} className="text-secondary mb-1">
              {bullet}
            </li>
          ))}
        </ul>
      )}

      {para.links?.length > 0 && (
        <div className="mb-2">
          {para.links.map((link, i) => (
            <a
              key={i}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="d-block text-primary fw-semibold text-decoration-none"
            >
              🔗 {link.label}
            </a>
          ))}
        </div>
      )}

      {para.buttons?.length > 0 && (
        <div className="mt-3">
          {para.buttons.map((btn, i) => (
            <Button
              key={i}
              variant="primary"
              className="me-2 mt-2"
              style={{ borderRadius: "6px" }}
              onClick={() => window.open(btn.url, "_blank")}
            >
              {btn.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
};
