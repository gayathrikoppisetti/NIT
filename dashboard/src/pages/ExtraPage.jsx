import React from "react";
import Announcement from "../components/Announcement";
import CarouseManager from "../components/CarouseManager";

const ExtraPage = () => {
  return (
    <div className="container my-5">
      <h1 className="text-center mb-5 fw-bold">Extra Features Manager</h1>

      {/* Announcement Manager Section */}
      <div className="card shadow-sm border-info mb-5">
        <div className="card-header bg-info text-white">
          <h4 className="mb-0">Announcement Manager</h4>
        </div>
        <div className="card-body">
          <p className="text-muted mb-3">
            Manage important announcements or alerts displayed on your site.
          </p>
          <Announcement />
        </div>
      </div>

      {/* Carousel Manager Section */}
      <div className="card shadow-sm border-warning">
        <div className="card-header bg-warning text-dark">
          <h4 className="mb-0">Carousel Manager</h4>
        </div>
        <div className="card-body">
          <p className="text-muted mb-3">
            Control homepage banners, carousel images, and their order here.
          </p>
          <CarouseManager />
        </div>
      </div>
    </div>
  );
};

export default ExtraPage;
