import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Bell,
  ChevronDown,
  Clock3,
  GraduationCap,
  LogOut,
  Menu,
  Search,
  UserCircle,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import api from "../services/api";
import "./HSF.css";

const pageTitles = {
  dashboard: "Dashboard",
  roles: "Role Management",
  users: "User Management",
  students: "Student Management",
  permissions: "Role & Permissions",
  projects: "Project Management",
  tasks: "Task Management",
  scores: "Scores & Remarks",
  reports: "Reports",
  profile: "Profile",
  settings: "Settings",
  priorities: "Priority Management",
  progress: "Progress",
  doubts: "Doubts & Queries",
};

const viewsByRole = {
  Admin: ["dashboard", "roles", "users", "permissions", "projects", "tasks", "reports", "profile", "settings", "priorities"],
  Faculty: ["dashboard", "projects", "tasks", "students", "scores", "reports", "profile", "doubts", "priorities"],
  Student: ["dashboard", "projects", "tasks", "progress", "scores", "profile", "doubts"],
};

function makeTaskNotice(task, role) {
  const dueDate = task.dueDate || task.taskDueDate;
  if (!dueDate) return null;
  const due = new Date(dueDate);
  if (Number.isNaN(due.getTime())) return null;

  const status = task.status || task.taskStatusName || "Pending";
  if (status.toLowerCase() === "completed") return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDay = new Date(due);
  dueDay.setHours(0, 0, 0, 0);
  const daysUntil = Math.ceil((dueDay - today) / 86400000);
  if (daysUntil > 7) return null;

  const overdue = daysUntil < 0;
  const dateLabel = due.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return {
    id: String(task.taskId || task.taskID),
    title: task.taskTitle || "Untitled task",
    project: task.projectTitle || "",
    dueAt: due.toISOString(),
    dueDate: dateLabel,
    message: overdue ? `Overdue · due ${dateLabel}` : `Due ${daysUntil === 0 ? "today" : `in ${daysUntil} day${daysUntil === 1 ? "" : "s"}`}`,
    role,
  };
}

export default function Header({
  activeView = "dashboard",
  role = "Admin",
  userName = "Smit Pipalava",
  userId,
  onViewChange,
  onMenuToggle,
  mobileNavOpen = false,
  notificationsEnabled = true,
  canEvaluate = true,
  avatar,
}) {
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationState, setNotificationState] = useState("idle");
  const [notificationError, setNotificationError] = useState("");
  const [notificationRetry, setNotificationRetry] = useState(0);
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);
  const notificationRef = useRef(null);
  const profileButtonRef = useRef(null);
  const searchInputRef = useRef(null);
  const notificationButtonRef = useRef(null);

  const initials = userName.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const searchableViews = useMemo(() => (viewsByRole[role] || viewsByRole.Admin)
    .map((view) => ({ view, title: pageTitles[view] || view }))
    .filter(({ view }) => !(role === "Faculty" && view === "scores" && !canEvaluate))
    .filter(({ title }) => !searchValue.trim() || title.toLowerCase().includes(searchValue.trim().toLowerCase())), [role, searchValue, canEvaluate]);

  useEffect(() => {
    function handlePointerDown(event) {
      if (!dropdownRef.current?.contains(event.target)) setShowDropdown(false);
      if (!searchRef.current?.contains(event.target)) setShowSearchResults(false);
      if (!notificationRef.current?.contains(event.target)) setShowNotifications(false);
    }

    function handleKeyDown(event) {
      if (event.key !== "Escape") return;
      const focusTarget = showLogoutModal || showDropdown
        ? profileButtonRef.current
        : showNotifications
          ? notificationButtonRef.current
          : showSearchResults
            ? searchInputRef.current
            : null;
      setShowDropdown(false);
      setShowSearchResults(false);
      setShowNotifications(false);
      setShowLogoutModal(false);
      focusTarget?.focus();
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showDropdown, showSearchResults, showNotifications, showLogoutModal]);

  useEffect(() => {
    if (!showLogoutModal) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [showLogoutModal]);

  useEffect(() => {
    if (!showNotifications) return undefined;
    if (!notificationsEnabled) {
      setNotifications([]);
      setNotificationState("paused");
      setNotificationError("");
      return undefined;
    }
    let cancelled = false;

    async function loadNotifications() {
      setNotificationState("loading");
      setNotificationError("");
      try {
        let response;
        let sourceTasks = [];
        if (role === "Admin") {
          response = await api.dashboard.getOverdueTasks();
          sourceTasks = response?.data || [];
        } else if (role === "Faculty" && userId) {
          response = await api.dashboard.getFaculty(userId);
          sourceTasks = response?.data?.tasks || [];
        } else if (role === "Student" && userId) {
          response = await api.dashboard.getStudent(userId);
          sourceTasks = response?.data?.tasks || [];
        } else {
          throw new Error("Your account could not be identified. Sign in again to load notifications.");
        }

        if (!response?.success || !Array.isArray(sourceTasks)) {
          throw new Error(response?.message || "Notifications are unavailable right now.");
        }

        const notices = sourceTasks
          .map((task) => makeTaskNotice(task, role))
          .filter(Boolean)
          .sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
        if (!cancelled) {
          setNotifications(notices);
          setNotificationState("ready");
        }
      } catch (error) {
        if (!cancelled) {
          setNotificationError(error.message || "Notifications are unavailable right now.");
          setNotificationState("error");
        }
      }
    }

    loadNotifications();
    return () => { cancelled = true; };
  }, [showNotifications, role, userId, notificationRetry, notificationsEnabled]);

  const confirmLogout = () => {
    api.auth.logout();
    setShowLogoutModal(false);
    navigate("/", { replace: true });
  };

  const openView = (view) => {
    onViewChange?.(view);
    setSearchValue("");
    setShowSearchResults(false);
    setShowNotifications(false);
  };

  const submitSearch = (event) => {
    event.preventDefault();
    if (searchableViews.length) openView(searchableViews[0].view);
  };

  const notificationCount = notificationState === "ready" ? notifications.length : 0;

  return (
    <>
    <header className="header">
      <button
        type="button"
        className="mobile-menu-toggle"
        aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={mobileNavOpen}
        aria-controls="primary-navigation"
        onClick={onMenuToggle}
      >
        {mobileNavOpen ? <X size={21} /> : <Menu size={21} />}
      </button>

      <button type="button" className="logo" onClick={() => navigate(`/${role.toLowerCase()}/dashboard`)} aria-label="Go to dashboard">
        <span className="logo-mark"><GraduationCap size={22} /></span>
        <span className="logo-title">SP PROJECT MANAGEMENT SYSTEM <span className="role-chip">{role}</span></span>
      </button>

      <div className="header-right">
        <div className="header-search-wrap" ref={searchRef}>
          <form className="search-box" role="search" onSubmit={submitSearch}>
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              ref={searchInputRef}
              aria-label="Search workspace pages"
              aria-expanded={showSearchResults}
              aria-controls="header-search-results"
              placeholder="Find a workspace page..."
              value={searchValue}
              onChange={(event) => { setSearchValue(event.target.value); setShowSearchResults(true); }}
              onFocus={() => setShowSearchResults(true)}
              onKeyDown={(event) => { if (event.key === "Escape") setShowSearchResults(false); }}
            />
          </form>
          {showSearchResults && (
            <div className="header-search-results" id="header-search-results" role="listbox" aria-label="Workspace pages">
              {searchableViews.length ? searchableViews.slice(0, 5).map(({ view, title }) => (
                <button type="button" key={view} role="option" aria-selected={view === activeView} onClick={() => openView(view)}>
                  <Search size={15} aria-hidden="true" /><span>{title}</span>
                </button>
              )) : <p>No matching pages</p>}
            </div>
          )}
        </div>

        <div className="notification-container" ref={notificationRef}>
          <button
            className="icon-button"
            type="button"
            ref={notificationButtonRef}
            aria-label={`Notifications${notificationCount ? `, ${notificationCount} due task${notificationCount === 1 ? "" : "s"}` : ""}`}
            aria-expanded={showNotifications}
            aria-controls="notification-center"
            onClick={() => { setShowNotifications((open) => !open); setShowSearchResults(false); }}
          >
            <Bell size={20} aria-hidden="true" />
            {notificationCount > 0 && <span className="badge">{notificationCount > 9 ? "9+" : notificationCount}</span>}
          </button>
          {showNotifications && (
            <section className="notification-menu" id="notification-center" aria-label="Notification center">
              <div className="notification-menu-heading">
                <strong>Due task reminders</strong>
                {notificationState === "ready" && <span>{notificationCount} found</span>}
              </div>
              {notificationState === "loading" && <p className="notification-state"><span className="loading-spinner" /> Loading reminders…</p>}
              {notificationState === "error" && (
                <div className="notification-state notification-state-error">
                  <AlertCircle size={17} /><span>{notificationError}</span>
                  <button type="button" onClick={() => setNotificationRetry((value) => value + 1)}>Try again</button>
                </div>
              )}
              {notificationState === "paused" && <p className="notification-state">Project reminders are disabled in Admin Settings.</p>}
              {notificationState === "ready" && notifications.length === 0 && (
                <p className="notification-state">No overdue or upcoming tasks in the next 7 days.</p>
              )}
              {notificationState === "ready" && notifications.map((notification) => (
                <button type="button" className="notification-item" key={notification.id} onClick={() => openView("tasks")}>
                  <span className="notification-item-icon"><Clock3 size={17} aria-hidden="true" /></span>
                  <span>
                    <strong>{notification.title}</strong>
                    {notification.project && <small>{notification.project}</small>}
                    <small>{notification.message}</small>
                  </span>
                </button>
              ))}
            </section>
          )}
        </div>

        <div className="profile-dropdown-container" ref={dropdownRef}>
          <button
            type="button"
            className="user-pill"
            aria-expanded={showDropdown}
            aria-controls="user-profile-menu"
            onClick={() => { setShowDropdown((open) => !open); setShowNotifications(false); }}
            ref={profileButtonRef}
          >
            {avatar ? (
              <img src={avatar} alt="" className="avatar-dot" style={{ objectFit: "cover", width: "28px", height: "28px", borderRadius: "50%", margin: 0 }} />
            ) : <span className="avatar-dot" aria-hidden="true">{initials}</span>}
            <span className="user-pill-name">{userName}</span>
            <ChevronDown size={14} aria-hidden="true" />
          </button>
          {showDropdown && (
            <div className="profile-dropdown-menu" id="user-profile-menu">
              <div className="profile-menu-role">Logged in as <strong>{role}</strong></div>
              <button type="button" className="dropdown-item" onClick={() => { setShowDropdown(false); openView("profile"); }}>
                <UserCircle size={16} /><span>My Profile</span>
              </button>
              <button type="button" className="dropdown-item danger" onClick={() => { setShowDropdown(false); setShowLogoutModal(true); }}>
                <LogOut size={16} /><span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>

    </header>
    {showLogoutModal && createPortal(
        <div className="logout-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowLogoutModal(false); }}>
          <section className="logout-modal-content" role="dialog" aria-modal="true" aria-labelledby="logout-title" aria-describedby="logout-message">
            <div className="logout-modal-icon"><LogOut size={28} aria-hidden="true" /></div>
            <h2 className="logout-modal-title" id="logout-title">Confirm Logout</h2>
            <p className="logout-modal-message" id="logout-message">Are you sure you want to logout?</p>
            <div className="logout-modal-actions">
              <button type="button" className="btn-spms btn-spms-secondary" onClick={() => setShowLogoutModal(false)}>Cancel</button>
              <button type="button" className="btn-spms btn-spms-danger" onClick={confirmLogout}>Logout</button>
            </div>
          </section>
        </div>,
        document.body,
      )}
    </>
  );
}
