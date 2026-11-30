import React, { useState } from "react";
import { Plus, Edit2, Trash2, Search, Sparkles, X, Phone } from "lucide-react";
import useModalAccessibility from "./useModalAccessibility";

export default function ManageUsers({ users, roles, onAddUser, onEditUser, onDeleteUser }) {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isEdit, setIsEdit] = useState(false);
  const [formData, setFormData] = useState({ id: "", name: "", email: "", contactNo: "", password: "", role: "Student", status: "Active" });
  const [operationError, setOperationError] = useState("");
  const [saving, setSaving] = useState(false);

  const closeProfile = () => {
    setShowProfileModal(false);
    setSelectedUser(null);
  };

  useModalAccessibility(showModal || showProfileModal, () => {
    setShowModal(false);
    closeProfile();
  });

  const handleOpenAdd = () => {
    setFormData({ id: "", name: "", email: "", contactNo: "", password: "", role: roles[0] || "Student", status: "Active" });
    setOperationError("");
    setIsEdit(false);
    setShowModal(true);
  };

  const handleOpenEdit = (user, e) => {
    e.stopPropagation();
    setFormData({
      id: user.id,
      name: user.name,
      email: user.email,
      contactNo: user.contactNo || "",
      password: "",
      role: user.role || "Student",
      status: getUserStatus(user)
    });
    setOperationError("");
    setIsEdit(true);
    setShowModal(true);
  };

  const handleOpenProfile = (user) => {
    setSelectedUser(user);
    setShowProfileModal(true);
  };

  const handleDelete = async (user, e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete user "${user.name}"?`)) {
      setOperationError("");
      try {
        await onDeleteUser(user.id);
      } catch (error) {
        setOperationError(error.message || "Could not delete the user.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) return;
    if (!isEdit && formData.password.length < 10) {
      setOperationError("Set a password with at least 10 characters.");
      return;
    }
    setSaving(true);
    setOperationError("");
    try {
      if (isEdit) await onEditUser(formData);
      else await onAddUser({ ...formData, id: Date.now().toString() });
      setShowModal(false);
    } catch (error) {
      setOperationError(error.message || "Could not save the user.");
    } finally {
      setSaving(false);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase())
  );

  const getInitials = (name) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const getRoleBadgeStyle = (role) => {
    if (role === "Admin") {
      return { background: "rgba(239, 68, 68, 0.08)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.16)" };
    }
    if (role === "Faculty") {
      return { background: "rgba(59, 130, 246, 0.08)", color: "#3b82f6", border: "1px solid rgba(59, 130, 246, 0.16)" };
    }
    return { background: "rgba(16, 185, 129, 0.08)", color: "#10b981", border: "1px solid rgba(16, 185, 129, 0.16)" };
  };

  const getAvatarStyle = (role) => {
    if (role === "Admin") {
      return { backgroundColor: "#ef4444" };
    }
    if (role === "Faculty") {
      return { backgroundColor: "#3b82f6" };
    }
    return { backgroundColor: "#10b981" };
  };

  const getUserStatus = (user) => user.isActive === false ? "Inactive" : user.status || "Active";

  return (
    <div className="crud-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage System Users</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "4px" }}>
            Add, edit, or remove user accounts and configure security roles.
          </p>
        </div>
        <button className="btn-spms btn-spms-primary" onClick={handleOpenAdd}>
          <Plus size={16} /> Add User
        </button>
      </div>
      {operationError && !showModal && <div role="alert" className="auth-error-message">{operationError}</div>}

      <div className="action-bar">
        <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
          <input
            type="text"
            className="search-input"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: "36px", width: "320px" }}
          />
          <Search size={16} style={{ position: "absolute", left: "12px", color: "var(--text-secondary)" }} />
        </div>
        <div style={{ color: "var(--text-secondary)", fontSize: "14px", fontWeight: "600" }}>
          Showing {filteredUsers.length} of {users.length} users
        </div>
      </div>

      {/* USER CARDS GRID */}
      <div className="user-cards-grid">
        {filteredUsers.map((user) => {
          const initials = getInitials(user.name);
          const rStyle = getRoleBadgeStyle(user.role);
          const avStyle = getAvatarStyle(user.role);
          const statusVal = getUserStatus(user);
          return (
            <div className="user-card" key={user.id}>
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="user-card-avatar" style={{ objectFit: "cover", border: "1px solid var(--border)" }} />
              ) : (
                <div className="user-card-avatar" style={avStyle}>
                  {initials}
                </div>
              )}
              <h3 className="user-card-name">{user.name}</h3>
              <div className="user-card-email">{user.email}</div>

              <div style={{ display: "flex", gap: "8px", margin: "4px 0 16px" }}>
                <span className="badge-spms" style={rStyle}>{user.role}</span>
                <span className={`badge-spms badge-spms-${statusVal.toLowerCase()}`} style={{ fontSize: "10px", padding: "4px 8px" }}>{statusVal}</span>
              </div>

              <div className="user-card-footer" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="btn-spms btn-spms-secondary" aria-label={`View ${user.name}'s profile`} style={{ padding: "6px 12px", fontSize: "12px" }} onClick={() => handleOpenProfile(user)}>
                  View Profile
                </button>
                <div style={{ display: "inline-flex", gap: "4px" }}>
                  <button type="button" className="btn-spms btn-spms-warning" aria-label={`Edit ${user.name}`} style={{ padding: "6px", minWidth: "38px", minHeight: "38px" }} onClick={(e) => handleOpenEdit(user, e)}>
                    <Edit2 size={12} />
                  </button>
                  <button type="button" className="btn-spms btn-spms-danger" aria-label={`Delete ${user.name}`} style={{ padding: "6px", minWidth: "38px", minHeight: "38px" }} onClick={(e) => handleDelete(user, e)}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredUsers.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Sparkles size={32} />
          </div>
          <h3>No Users Found</h3>
          <p>No user accounts match your search parameters.</p>
        </div>
      )}

      {/* Add / Edit Form Modal */}
      {showModal && (
        <div className="modal-backdrop-spms">
          <div className="modal-content-spms">
            <h2 className="modal-title">{isEdit ? "Edit User Details" : "Register New User"}</h2>
            {operationError && <div role="alert" className="auth-error-message">{operationError}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group-spms">
                <label htmlFor="userName">Full Name</label>
                <input
                  id="userName"
                  type="text"
                  className="form-control-spms"
                  placeholder="Smit Pipalava"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group-spms">
                <label htmlFor="userMobile">Mobile Number</label>
                <input id="userMobile" type="tel" autoComplete="tel" maxLength={15} className="form-control-spms" value={formData.contactNo} onChange={(e) => setFormData({ ...formData, contactNo: e.target.value })} required />
              </div>

              {!isEdit && <div className="form-group-spms">
                <label htmlFor="userPassword">Initial Password</label>
                <input id="userPassword" type="password" autoComplete="new-password" minLength={10} className="form-control-spms" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required />
              </div>}

              <div className="form-group-spms">
                <label htmlFor="userEmail">Email Address</label>
                <input
                  id="userEmail"
                  type="email"
                  className="form-control-spms"
                  placeholder="admin@spms.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="form-group-spms">
                <label htmlFor="userRole">Assign Role</label>
                <select
                  id="userRole"
                  className="form-control-spms"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                >
                  {roles.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group-spms">
                <label htmlFor="userStatus">Status</label>
                <select
                  id="userStatus"
                  className="form-control-spms"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="modal-actions-spms">
                <button type="button" className="btn-spms btn-spms-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-spms btn-spms-primary" disabled={saving}>
                  {saving ? "Saving…" : isEdit ? "Update User" : "Add User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Profile Detail Popup Modal */}
      {showProfileModal && selectedUser && (
        <div className="modal-backdrop-spms" onMouseDown={(event) => { if (event.target === event.currentTarget) closeProfile(); }}>
          <section className="modal-content-spms" role="dialog" aria-modal="true" aria-labelledby="user-profile-title" style={{ maxWidth: "440px", textAlign: "center" }}>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button type="button" aria-label="Close user profile" className="task-drawer-close" onClick={closeProfile}>
                <X size={18} />
              </button>
            </div>

            {selectedUser.avatar ? (
              <img src={selectedUser.avatar} alt={selectedUser.name} className="user-card-avatar" style={{ objectFit: "cover", margin: "0 auto 16px", width: "80px", height: "80px", borderRadius: "50%", border: "2px solid var(--border)" }} />
            ) : (
              <div className="user-card-avatar" style={{ ...getAvatarStyle(selectedUser.role), margin: "0 auto 16px", width: "80px", height: "80px", fontSize: "28px" }}>
                {getInitials(selectedUser.name)}
              </div>
            )}

            <h2 id="user-profile-title" style={{ fontSize: "20px", fontWeight: "800", color: "var(--text-primary)" }}>{selectedUser.name}</h2>
            <div style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "4px" }}>{selectedUser.email}</div>

            <div style={{ display: "flex", gap: "8px", justifyContent: "center", margin: "16px 0 24px" }}>
              <span className="badge-spms" style={getRoleBadgeStyle(selectedUser.role)}>{selectedUser.role}</span>
              <span className={`badge-spms badge-spms-${getUserStatus(selectedUser).toLowerCase()}`}>{getUserStatus(selectedUser)}</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px", borderTop: "1px solid var(--border)", paddingTop: "20px", textAlign: "left" }}>
              {selectedUser.contactNo && <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px" }}>
                <Phone size={16} style={{ color: "var(--primary-secondary)" }} />
                <span><strong>Phone:</strong> {selectedUser.contactNo}</span>
              </div>}
            </div>

            <div className="modal-actions-spms" style={{ marginTop: "28px", justifyContent: "center" }}>
              <button type="button" className="btn-spms btn-spms-primary" style={{ width: "100%" }} onClick={closeProfile}>
                Close Profile
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
