import React, { useState, useEffect, useRef } from "react";
import { GraduationCap, Search, Bell, LogOut, UserCircle, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./HSF.css";

const pageTitles = {
  dashboard: "Dashboard",
  roles: "Role Management",
  users: "User Management",
  students: "Student Management",
  faculty: "Faculty Management",
  permissions: "Role & Permissions",
  projects: "Project Management",
  tasks: "Task Management",
  scores: "Scores & Remarks",
  reports: "Reports",
  profile: "Profile",
  settings: "Settings",
  progress: "Progress",
  remarks: "Remarks",
  doubts: "Doubts & Queries",
};

export default function Header({ activeView = "dashboard", role = "Admin", userName = "Smit Pipalava", onViewChange, avatar }) {
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const dropdownRef = useRef(null);

  const currentTitle = pageTitles[activeView] || "Dashboard";
  const initials = userName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const triggerLogoutClick = () => {
    setShowDropdown(false);
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    localStorage.removeItem("spmsUser");
    navigate("/");
  };

  const handleProfileClick = () => {
    setShowDropdown(false);
    if (onViewChange) {
      onViewChange("profile");
    }
  };

  return (
    <header className="header">
      <div 
        className="logo" 
        onClick={() => navigate(`/${role.toLowerCase()}/dashboard`)}
        style={{ cursor: "pointer" }}
      >
        <span className="logo-mark">
          <GraduationCap size={22} />
        </span>
        <span>
          SP PROJECT MANAGEMENT SYSTEM
          <span style={{ fontWeight: 500, fontSize: "12px", color: "var(--primary-secondary)", marginLeft: "8px", background: "var(--hover)", padding: "4px 10px", borderRadius: "12px" }}>
            {role}
          </span>
        </span>
      </div>

      <div className="header-right">
        <div className="search-box">
          <Search size={16} style={{ color: "#6b7280" }} />
          <input
            type="text"
            placeholder="Search projects, tasks, activities..."
          />
        </div>

        <button className="icon-button" title="Notifications">
          <Bell size={20} />
          <span className="badge">3</span>
        </button>

        {/* Profile Dropdown Container */}
        <div className="profile-dropdown-container" ref={dropdownRef}>
          <div className="user-pill" onClick={() => setShowDropdown(!showDropdown)}>
            {avatar ? (
              <img src={avatar} alt={userName} className="avatar-dot" style={{ objectFit: "cover", width: "28px", height: "28px", borderRadius: "50%", margin: 0 }} />
            ) : (
              <span className="avatar-dot">{initials}</span>
            )}
            <span style={{ fontSize: "14px", fontWeight: "600" }}>{userName}</span>
            <ChevronDown size={14} style={{ color: "var(--text-secondary)", marginLeft: "4px" }} />
          </div>

          {showDropdown && (
            <div className="profile-dropdown-menu">
              <div style={{ padding: "8px 12px", borderBottom: "1px solid var(--border)", fontSize: "12px", color: "var(--text-secondary)" }}>
                Logged in as <strong>{role}</strong>
              </div>
              <button className="dropdown-item" onClick={handleProfileClick}>
                <UserCircle size={16} />
                <span>My Profile</span>
              </button>
              <button className="dropdown-item danger" onClick={triggerLogoutClick}>
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {showLogoutModal && (
        <div className="logout-modal-backdrop">
          <div className="logout-modal-content">
            <div className="logout-modal-icon">
              <LogOut size={28} />
            </div>
            <h3 className="logout-modal-title">Confirm Logout</h3>
            <p className="logout-modal-message">Are you sure you want to logout?</p>
            <div className="logout-modal-actions">
              <button 
                type="button" 
                className="btn-spms btn-spms-secondary" 
                onClick={() => setShowLogoutModal(false)}
              >
                Cancel
              </button>
              <button 
                type="button" 
                className="btn-spms btn-spms-danger" 
                onClick={confirmLogout}
                style={{ background: "#dc2626", color: "#ffffff", borderColor: "#dc2626" }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
