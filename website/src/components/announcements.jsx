// src/components/Announcements.jsx
import React from "react";
import { Container } from "react-bootstrap";

const Announcements = ({ messages, bgColor = "#f8f9fa", textColor = "#495057" }) => {
  if (!messages || messages.length === 0) return null;

  return (
    <>
      <div
        className="conference-ticker"
        style={{
          overflow: "hidden",
          whiteSpace: "nowrap",
          backgroundColor: bgColor,
          borderBottom: "1px solid #e9ecef",
          padding: "12px 0",
          fontWeight: "500",
          position: "relative",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
        }}
      >
        {/* Conference Updates Label */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            background: "#007bff",
            color: "white",
            padding: "0 16px",
            display: "flex",
            alignItems: "center",
            fontSize: "12px",
            fontWeight: "600",
            textTransform: "uppercase",
            zIndex: 2,
            letterSpacing: "0.5px",
          }}
        >
          📢 Updates
        </div>

        <Container style={{ paddingLeft: "120px" }}>
          <div
            className="scroll-content"
            style={{
              display: "inline-block",
              animation: "scroll-left 30s linear infinite",
            }}
          >
            {messages.map((msg, idx) => (
              <span
                key={idx}
                style={{
                  marginRight: "60px",
                  color: textColor,
                  fontSize: "14px",
                  fontWeight: "500",
                  position: "relative",
                }}
              >
                <span style={{ 
                  color: "#007bff", 
                  marginRight: "8px",
                  fontSize: "12px" 
                }}>
                  ●
                </span>
                {msg}
              </span>
            ))}
          </div>
        </Container>

        {/* Subtle fade on right edge */}
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            width: "30px",
            background: `linear-gradient(to left, ${bgColor}, transparent)`,
            pointerEvents: "none",
            zIndex: 1,
          }}
        />
      </div>

      <style>
        {`
          @keyframes scroll-left {
            0% {
              transform: translateX(100%);
            }
            100% {
              transform: translateX(-100%);
            }
          }

          .conference-ticker:hover .scroll-content {
            animation-play-state: paused;
          }

          .conference-ticker {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          }

          @media (max-width: 768px) {
            .conference-ticker div[style*="paddingLeft"] {
              padding-left: 100px !important;
            }
            
            .conference-ticker div[style*="Updates"] {
              padding: 0 12px !important;
              font-size: 11px !important;
            }
            
            .scroll-content span {
              font-size: 13px !important;
              margin-right: 50px !important;
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .scroll-content {
              animation: none !important;
            }
          }
        `}
      </style>
    </>
  );
};

export default Announcements;