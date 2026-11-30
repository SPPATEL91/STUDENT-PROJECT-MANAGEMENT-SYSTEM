import React, { useEffect, useState } from "react";
import {
  LayoutGrid,
  Shield,
  Users,
  GraduationCap,
  KeyRound,
  FolderKanban,
  ListTodo,
  Award,
  BarChart3,
  UserCircle,
  Settings,
  LogOut,
  X,
  TrendingUp,
  HelpCircle,
  Sliders,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import api from "../services/api";
import "./HSF.css";

export default function Sidebar({ activeView = "dashboard", onViewChange, role = "Admin", userName = "Smit Pipalava", avatar, mobileNavOpen = false, canEvaluate = true, onCloseMobileNav }) {
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    if (!showLogoutModal) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setShowLogoutModal(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [showLogoutModal]);

  const initials = userName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const menuByRole = {
    Admin: [
      { icon: LayoutGrid, label: "Dashboard", value: "dashboard" },
      { icon: Shield, label: "Role Management", value: "roles" },
      { icon: Users, label: "Users", value: "users" },
      { icon: KeyRound, label: "User Roles", value: "permissions" },
      { icon: FolderKanban, label: "Projects", value: "projects" },
      { icon: ListTodo, label: "Tasks", value: "tasks" },
      { icon: Sliders, label: "Priorities", value: "priorities" },
      { icon: BarChart3, label: "Reports", value: "reports" },
      { icon: UserCircle, label: "Profile", value: "profile" },
      { icon: Settings, label: "Settings", value: "settings" },
    ],
    Faculty: [
      { icon: LayoutGrid, label: "Dashboard", value: "dashboard" },
      { icon: FolderKanban, label: "Projects", value: "projects" },
      { icon: ListTodo, label: "Tasks", value: "tasks" },
      { icon: Sliders, label: "Priorities", value: "priorities" },
      { icon: GraduationCap, label: "Students", value: "students" },
      { icon: Award, label: "Evaluation", value: "scores" },
      { icon: HelpCircle, label: "Doubts", value: "doubts" },
      { icon: BarChart3, label: "Reports", value: "reports" },
      { icon: UserCircle, label: "Profile", value: "profile" },
    ],
    Student: [
      { icon: LayoutGrid, label: "Dashboard", value: "dashboard" },
      { icon: FolderKanban, label: "My Project", value: "projects" },
      { icon: ListTodo, label: "My Tasks", value: "tasks" },
      { icon: HelpCircle, label: "Doubts", value: "doubts" },
      { icon: TrendingUp, label: "Progress", value: "progress" },
      { icon: Award, label: "Scores", value: "scores" },
      { icon: UserCircle, label: "Profile", value: "profile" },
    ],
  };

  const menuItems = (menuByRole[role] || menuByRole.Admin)
    .filter((item) => !(role === "Faculty" && item.value === "scores" && !canEvaluate));

  const triggerLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    api.auth.logout();
    navigate("/", { replace: true });
  };

  return (
    <>
    {mobileNavOpen && <button type="button" className="mobile-nav-backdrop" aria-label="Close navigation menu" onClick={onCloseMobileNav} />}
    <aside className={`sidebar${mobileNavOpen ? " mobile-open" : ""}`} id="primary-navigation" aria-label={`${role} navigation`}>
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <GraduationCap size={22} />
        </div>
        <div>
          <strong>SPMS</strong>
          <span>{role} workspace</span>
        </div>
        <button type="button" className="sidebar-mobile-close" aria-label="Close navigation menu" onClick={onCloseMobileNav}><X size={21} /></button>
      </div>

      <p className="sidebar-title">
        {role} Menu
      </p>
      
      <div className="sidebar-menu-scroll">
        <nav aria-label={`${role} sections`}>
          {menuItems.map(({ icon: Icon, label, value }) => (
            <button 
              key={value} 
              className={`sidebar-link ${activeView === value ? "active" : ""}`}
              aria-current={activeView === value ? "page" : undefined}
              onClick={() => { onViewChange(value); onCloseMobileNav?.(); }}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
          <button className="sidebar-link" onClick={triggerLogoutClick}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </nav>
      </div>

      <div className="sidebar-profile">
        {avatar ? (
          <img src={avatar} alt={userName} className="sidebar-avatar" style={{ objectFit: "cover", width: "36px", height: "36px", borderRadius: "50%" }} />
        ) : (
          <div className="sidebar-avatar">{initials}</div>
        )}
        <div className="sidebar-profile-info">
          <strong>{userName}</strong>
          <span>{role}</span>
        </div>
      </div>

    </aside>
    {showLogoutModal && createPortal(
        <div className="logout-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowLogoutModal(false); }}>
          <section className="logout-modal-content" role="dialog" aria-modal="true" aria-labelledby="sidebar-logout-title">
            <div className="logout-modal-icon">
              <LogOut size={28} />
            </div>
            <h2 className="logout-modal-title" id="sidebar-logout-title">Confirm Logout</h2>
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
          </section>
        </div>,
        document.body,
      )}
    </>
  );
}
