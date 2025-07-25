import React from "react";
import { Link } from "react-router-dom";
import { Button } from "react-bootstrap";
import { FaArrowRight } from "react-icons/fa";

const CTASection = () => {
  return (
    <section className="cta-section text-center py-5 bg-primary text-white">
      <div className="container">
        <h2 className="cta-title mb-3">Ready to Elevate Your Career?</h2>
        <p className="cta-text mb-4">
          Register today and join thousands of professionals shaping the future.
        </p>

        <Button as={Link} to="/register" className="cta-button" size="lg" variant="light">
          Register Now <FaArrowRight className="ms-2" />
        </Button>

        <p className="cta-note mt-3">
          Early bird pricing ends on <strong>June 30th, 2025</strong>
        </p>
      </div>
    </section>
  );
};

export default CTASection;
