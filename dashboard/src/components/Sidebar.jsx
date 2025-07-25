import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  FaBars,
  FaSitemap,
  FaCog,
  FaSignOutAlt,
  FaFileAlt,
  FaChartLine,
  FaBullhorn,
  FaImages,
  FaTools,
} from "react-icons/fa";

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleSidebar = () => setIsOpen(!isOpen);
  const closeSidebar = () => setIsOpen(false);

  return (
    <>
      <button
        onClick={toggleSidebar}
        className="hamburger-btn"
        aria-label="Toggle sidebar"
      >
        <FaBars size={24} />
      </button>

      {/* Sidebar */}
      <nav className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <a href="/" className="sidebar-brand" onClick={closeSidebar}>
            <FaChartLine className="me-2" />
            Dashboard
          </a>
        </div>
        <div className="sidebar-menu">
          <NavLink
            to="/dashboard"
            className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}
            onClick={closeSidebar}
          >
            <FaChartLine />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/header-nav"
            className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}
            onClick={closeSidebar}
          >
            <FaSitemap />
            <span>Header & Navigation Manager</span>
          </NavLink>

          <NavLink
            to="/footer"
            className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}
            onClick={closeSidebar}
          >
            <FaSitemap />
            <span>footer Manager</span>
          </NavLink>

          <NavLink
            to="/dates"
            className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}
            onClick={closeSidebar}
          >
            <FaFileAlt />
            <span>Important Dates Manager</span>
          </NavLink>

          <NavLink
            to="/faq-editor"
            className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}
            onClick={closeSidebar}
          >
            <FaFileAlt />
            <span>FAQ Editor</span>
          </NavLink>

          

          <NavLink
            to="/hero"
            className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}
            onClick={closeSidebar}
          >
            <FaFileAlt />
            <span>Hero Section Manager</span>
          </NavLink>

          <NavLink
            to="/speakers"
            className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}
            onClick={closeSidebar}
          >
            <FaFileAlt />
            <span>Speakers Manager</span>
          </NavLink>

          <NavLink
            to="/extra"
            className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}
            onClick={closeSidebar}
          >
            <FaBullhorn />
            <span>Extra Manager</span>
          </NavLink>

          <NavLink
            to="/about-content"
            className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}
            onClick={closeSidebar}
          >
            <FaFileAlt />
            <span>About Page Content Manager</span>
          </NavLink>

          <NavLink
            to="/paper-content"
            className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}
            onClick={closeSidebar}
          >
            <FaFileAlt />
            <span>CallForPaper Page Manager</span>
          </NavLink>

          <NavLink
            to="/committee"
            className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}
            onClick={closeSidebar}
          >
            <FaTools />
            <span>Committe Manager</span>
          </NavLink>

          <NavLink
            to="/register"
            className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}
            onClick={closeSidebar}
          >
            <FaTools />
            <span>Registration Manager</span>
          </NavLink>


          <NavLink
            to="/settings"
            className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}
            onClick={closeSidebar}
          >
            <FaTools />
            <span>Settings</span>
          </NavLink>

          <a href="/logout" className="sidebar-item" onClick={closeSidebar}>
            <FaSignOutAlt />
            <span>Logout</span>
          </a>
        </div>
      </nav>

      {/* Overlay */}
      {isOpen && <div className="overlay" onClick={toggleSidebar}></div>}
    </>
  );
};

export default Sidebar;
