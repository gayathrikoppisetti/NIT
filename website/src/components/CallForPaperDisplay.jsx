import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import api from "../services/api";

const CallForPaperDisplay = () => {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSections = async () => {
    try {
      setLoading(true);
      const res = await api.get("/paper");
      setSections(res.data);
    } catch (err) {
      console.error("Error fetching sections:", err);
      setError("Failed to load about sections");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSections();
  }, []);

  const renderBullets = (bullets, isCard = false) => {
    if (!bullets || bullets.length === 0) return null;
    return (
      <ul 
        style={{ 
          textAlign: "left", 
          margin: isCard ? "20px 0" : "20px auto", 
          display: isCard ? "block" : "inline-block",
          paddingLeft: "20px",
          listStyleType: "disc"
        }}
      >
        {bullets.map((bullet, index) => (
          <li key={index} style={{ marginBottom: "8px" }}>{bullet}</li>
        ))}
      </ul>
    );
  };

  // Fixed button rendering function
  const renderButton = (buttonText, buttonLink) => {
    if (!buttonText || !buttonLink) return null;
    return (
      <div className="mt-3">
        <Button
          variant="primary"
          href={buttonLink}
          target="_blank"
          rel="noopener noreferrer"
          className="me-2 mb-2"
        >
          {buttonText}
        </Button>
      </div>
    );
  };

  // Odd sections - Gradient background style
  const renderOddSection = (section) => {
    return (
      <section
        key={section._id}
        style={{
          background: "linear-gradient(135deg, #f3f4f6, #ffffff)",
          padding: "60px 20px",
        }}
      >
        <Container>
          <Row className="align-items-center">
            <Col lg={12}>
              {/* Section Title */}
              <h2
                className="text-center mb-4"
                style={{
                  letterSpacing: "2px",
                  fontWeight: "400",
                  textTransform: "uppercase",
                }}
              >
                {section.title}
              </h2>

              {/* Section Subtitle */}
              {section.subtitle && (
                <h4
                  className="text-center mb-4"
                  style={{
                    fontWeight: "300",
                    color: "#666",
                  }}
                >
                  {section.subtitle}
                </h4>
              )}

              {/* Section Paragraphs */}
              {section.paragraphs &&
                section.paragraphs
                  .sort((a, b) => (a.order || 0) - (b.order || 0))
                  .map((paragraph, pIndex) => (
                    <div key={paragraph._id || pIndex} className="mb-4">
                      {/* Paragraph Image */}
                      {paragraph.imageUrl && (
                        <div className="text-center mb-4">
                          <img
                            src={paragraph.imageUrl}
                            alt="Section"
                            style={{
                              maxWidth: "100%",
                              height: "auto",
                              borderRadius: "8px",
                              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                            }}
                          />
                        </div>
                      )}

                      {/* Paragraph Text */}
                      {paragraph.text && (
                        <p
                          style={{
                            textAlign: "justify",
                            maxWidth: "800px",
                            margin: "20px auto",
                            fontWeight: "normal",
                          }}
                        >
                          {paragraph.text}
                        </p>
                      )}

                      {/* Paragraph Bullets */}
                      {paragraph.bullets && paragraph.bullets.length > 0 && (
                        <Row className="justify-content-center">
                          <Col md={8}>
                            {renderBullets(paragraph.bullets)}
                          </Col>
                        </Row>
                      )}

                      {/* Paragraph Button - FIXED */}
                      <div className="text-center">
                        {renderButton(paragraph.buttonText, paragraph.buttonLink)}
                      </div>
                    </div>
                  ))}
            </Col>
          </Row>
        </Container>
      </section>
    );
  };

  // Even sections - Card-based layout
  const renderEvenSection = (section) => {
    const paragraphs = section.paragraphs || [];
    const sortedParagraphs = paragraphs.sort((a, b) => (a.order || 0) - (b.order || 0));
    
    // Split paragraphs into two columns for card layout
    const midPoint = Math.ceil(sortedParagraphs.length / 2);
    const leftParagraphs = sortedParagraphs.slice(0, midPoint);
    const rightParagraphs = sortedParagraphs.slice(midPoint);

    return (
      <section key={section._id} className="py-5">
        <Container>
          {/* Section Title and Subtitle */}
          <Row className="mb-4">
            <Col lg={12} className="text-center">
              <h2
                className="mb-3"
                style={{
                  letterSpacing: "1px",
                  fontWeight: "500",
                }}
              >
                {section.title}
              </h2>
              {section.subtitle && (
                <h4
                  className="mb-4"
                  style={{
                    fontWeight: "300",
                    color: "#666",
                  }}
                >
                  {section.subtitle}
                </h4>
              )}
            </Col>
          </Row>

          <Row className="g-4">
            {/* Left Card */}
            <Col lg={6}>
              <Card className="h-100 hover-shadow">
                <Card.Body className="text-center">
                  {leftParagraphs.map((paragraph, pIndex) => (
                    <div key={paragraph._id || pIndex} className="mb-4">
                      {/* Paragraph Image */}
                      {paragraph.imageUrl && (
                        <div className="mb-3">
                          <img
                            src={paragraph.imageUrl}
                            alt="Paragraph"
                            style={{
                              maxWidth: "100%",
                              height: "auto",
                              borderRadius: "8px",
                            }}
                          />
                        </div>
                      )}

                      {/* Paragraph Text */}
                      {paragraph.text && (
                        <p style={{ 
                          textAlign: "justify", 
                          fontWeight: "bold",
                          marginBottom: "15px"
                        }}>
                          {paragraph.text}
                        </p>
                      )}

                      {/* Paragraph Bullets */}
                      {paragraph.bullets && paragraph.bullets.length > 0 && (
                        <div style={{ textAlign: "left" }}>
                          {renderBullets(paragraph.bullets, true)}
                        </div>
                      )}

                      {/* Paragraph Button - FIXED */}
                      {renderButton(paragraph.buttonText, paragraph.buttonLink)}
                    </div>
                  ))}
                </Card.Body>
              </Card>
            </Col>

            {/* Right Card */}
            <Col lg={6}>
              <Card className="h-100 hover-shadow">
                <Card.Body className="text-center">
                  {rightParagraphs.length > 0 ? (
                    rightParagraphs.map((paragraph, pIndex) => (
                      <div key={paragraph._id || pIndex} className="mb-4">
                        {/* Paragraph Image */}
                        {paragraph.imageUrl && (
                          <div className="mb-3">
                            <img
                              src={paragraph.imageUrl}
                              alt="Paragraph"
                              style={{
                                maxWidth: "100%",
                                height: "auto",
                                borderRadius: "8px",
                              }}
                            />
                          </div>
                        )}

                        {/* Paragraph Text */}
                        {paragraph.text && (
                          <p style={{ 
                            textAlign: "justify", 
                            fontWeight: "bold",
                            marginBottom: "15px"
                          }}>
                            {paragraph.text}
                          </p>
                        )}

                        {/* Paragraph Bullets */}
                        {paragraph.bullets && paragraph.bullets.length > 0 && (
                          <div style={{ textAlign: "left" }}>
                            {renderBullets(paragraph.bullets, true)}
                          </div>
                        )}

                        {/* Paragraph Button - FIXED */}
                        {renderButton(paragraph.buttonText, paragraph.buttonLink)}
                      </div>
                    ))
                  ) : (
                    // If no right paragraphs, show a placeholder or leave empty
                    <div className="d-flex align-items-center justify-content-center h-100">
                      <p className="text-muted">Additional content can be added here</p>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>
    );
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "200px" }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger m-4" role="alert">
        {error}
      </div>
    );
  }

  if (sections.length === 0) {
    return (
      <div className="alert alert-info m-4" role="alert">
        No about sections available at the moment.
      </div>
    );
  }

  return (
    <div>
      {sections
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .map((section, index) => {
          const sectionOrder = section.order !== undefined ? section.order : index + 1;
          const isOdd = sectionOrder % 2 === 1;
          
          return isOdd ? renderOddSection(section) : renderEvenSection(section);
        })}
      
      {/* Optional CSS for hover effects */}
      <style jsx>{`
        .hover-shadow {
          transition: box-shadow 0.3s ease-in-out;
        }
        
        .hover-shadow:hover {
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15) !important;
        }
        
        .card {
          border: 1px solid #e9ecef;
          border-radius: 8px;
        }
        
        .card-body {
          padding: 2rem;
        }
        
        @media (max-width: 768px) {
          .card-body {
            padding: 1.5rem;
          }
          
          section {
            padding: 40px 20px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default CallForPaperDisplay;