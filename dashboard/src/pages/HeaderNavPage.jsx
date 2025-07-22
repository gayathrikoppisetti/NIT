import React from "react";
import HeaderManager from "../components/HeaderManager";
import NavbarManager from "../components/NavbarManager";

const HeaderNavPage = () => {
  return (
    <div className="container my-5">

      <h1 className="text-center mb-5 fw-bold">Site Branding & Navigation Manager</h1>

      {/* Header Manager Section */}
      <div className="card shadow-sm border-primary mb-5">
        <div className="card-header bg-primary text-white">
          <h4 className="mb-0">Header Branding Manager</h4>
        </div>
        <div className="card-body">
          <p className="text-muted mb-3">
            Manage your site’s header titles, icons, and branding elements here.
          </p>
          <HeaderManager />
        </div>
      </div>

      {/* Navbar Manager Section */}
      <div className="card shadow-sm border-success">
        <div className="card-header bg-success text-white">
          <h4 className="mb-0">Navbar Manager</h4>
        </div>
        <div className="card-body">
          <p className="text-muted mb-3">
            Manage navigation items, dropdowns, and visibility for your site’s navbar.
          </p>
          <NavbarManager />
        </div>
      </div>

    </div>
  );
};

export default HeaderNavPage;
