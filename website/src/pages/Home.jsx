import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
  FaRocket, FaChartLine, FaUsers, FaCog,
  FaCalendarCheck, FaArrowRight
} from 'react-icons/fa';
import Announcements from '../components/announcements';
import CarouselDisplay from '../components/CarouselDisplay';
import './Home.css';
import api from '../services/api';

const Home = () => {
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/announcements");
        setAnnouncements(res.data.map((a) => a.message));
      } catch (err) {
        console.error("Failed to fetch announcements", err);
      }
    };
    fetchData();
  }, []);

  

  return (
    <div className="home-page">
      
      {/* Announcements Banner */}
      <Announcements messages={announcements} />
      {/* Hero Section */}
      <section
        className="hero-section"
        style={{
          background: "linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%)",
          backgroundImage: "url('/sample.png'), linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat"
        }}
      >
        <Container>
          <Row className="align-items-center">
            <Col lg={6} className="hero-content">
              <h1 className="hero-title mb-3">
                2<sup>nd</sup> International Conference on<br/>
                Signal Processing and Computer Vision (SIPCOV-2025)
              </h1>
              <div className="hero-subtitle mb-4">
                National Institute of Technology Silchar<br/>
                Conference Date: 8-9 August 2025
              </div>
              <div className="hero-buttons">
                <Button as={Link} to="/submit-paper" className="hero-btn" size="lg">
                  SUBMIT PAPER
                </Button>
                <Button as={Link} to="/brochure" className="hero-btn-outline" size="lg">
                  CONFERENCE BROCHURE
                </Button>
              </div>
            </Col>
            <Col lg={6} className="d-none d-lg-block text-end">
              <img
                src="/sample.png"
                alt="Conference Hero"
                className="img-fluid hero-image hero-image-animate"
              />
            </Col>
          </Row>
        </Container>
      </section>

      {/* Dynamic Carousel Section */}
      <section className="carousel-section">
        <CarouselDisplay />
      </section>

      {/* Speakers Demo Section */}
      <section className="speakers-section">
        <h2 className="section-title">Featured Speakers</h2>
        <div className="speakers-list">
          <div className="speaker-card">
            <img src="https://randomuser.me/api/portraits/men/32.jpg" alt="Speaker 1" className="speaker-photo" />
            <div className="speaker-name">Dr. John Doe</div>
            <div className="speaker-title">AI Researcher, MIT</div>
          </div>
          <div className="speaker-card">
            <img src="https://randomuser.me/api/portraits/women/44.jpg" alt="Speaker 2" className="speaker-photo" />
            <div className="speaker-name">Prof. Jane Smith</div>
            <div className="speaker-title">Professor, Stanford</div>
          </div>
          <div className="speaker-card">
            <img src="https://randomuser.me/api/portraits/men/65.jpg" alt="Speaker 3" className="speaker-photo" />
            <div className="speaker-name">Dr. Alan Turing</div>
            <div className="speaker-title">Pioneer, Computer Science</div>
          </div>
          <div className="speaker-card">
            <img src="https://randomuser.me/api/portraits/women/68.jpg" alt="Speaker 4" className="speaker-photo" />
            <div className="speaker-name">Dr. Ada Lovelace</div>
            <div className="speaker-title">Mathematician, Visionary</div>
          </div>
        </div>
      </section>

      {/* Sponsors Trail Section */}
      <section className="sponsors-section">
        <h2 className="section-title">Our Sponsors</h2>
        <div className="sponsors-logos">
          <img src="https://upload.wikimedia.org/wikipedia/commons/a/ab/Logo_TV_2015.png" alt="Sponsor 1" className="sponsor-logo" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg" alt="Sponsor 2" className="sponsor-logo" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/5/51/IBM_logo.svg" alt="Sponsor 3" className="sponsor-logo" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg" alt="Sponsor 4" className="sponsor-logo" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg" alt="Sponsor 5" className="sponsor-logo" />
        </div>
      </section>

      {/* Calendar Section */}
      <section className="calendar-section py-5">
        <Container>
          <Row className="align-items-center">
            <Col lg={5} className="mb-4 mb-lg-0">
              <h2 className="section-title">Mark Your Calendar</h2>
              <p className="mb-4">
                The ConferenceHub Annual Tech Conference is scheduled for September 15–17, 2023 at the Grand Tech Center in San Francisco.
              </p>
              <div className="d-flex align-items-center mb-3">
                <FaCalendarCheck className="calendar-icon" />
                <div>
                  <h5 className="mb-0">Conference Dates</h5>
                  <p className="mb-0">September 15–17, 2023</p>
                </div>
              </div>
              <Button as={Link} to="/schedule" variant="outline-primary" className="mt-3">
                View Full Schedule <FaArrowRight className="ms-2" />
              </Button>
            </Col>
            <Col lg={7}>
              <div className="calendar-card">
                <div className="calendar-header"><h3>Conference Schedule Overview</h3></div>
                <div className="calendar-body">
                  <div className="calendar-day"><div className="day-header">Day 1: Sept 15</div><div className="day-content"><p>Opening Keynote</p><p>Technology Panels</p><p>Welcome Reception</p></div></div>
                  <div className="calendar-day"><div className="day-header">Day 2: Sept 16</div><div className="day-content"><p>Workshops & Training</p><p>Networking Lunch</p><p>Industry Roundtables</p></div></div>
                  <div className="calendar-day"><div className="day-header">Day 3: Sept 17</div><div className="day-content"><p>Expert Panels</p><p>Closing Keynote</p><p>Farewell Party</p></div></div>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <h2 className="cta-title">Ready to Elevate Your Career?</h2>
          <p className="cta-text">Register today and join thousands of professionals shaping the future.</p>
          <Button as={Link} to="/register" className="cta-button" size="lg">
            Register Now <FaArrowRight className="ms-2" />
          </Button>
          <p className="cta-note">Early bird pricing ends on June 30th, 2023</p>
        </div>
      </section>
    </div>
  );
};

export default Home;
