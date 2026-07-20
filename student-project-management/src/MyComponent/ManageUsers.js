import React, { useState } from "react";
import { Plus, Edit2, Trash2, Search, Sparkles, X, Shield, Calendar, UserCheck } from "lucide-react";

export default function ManageUsers({ users, roles, onAddUser, onEditUser, onDeleteUser }) {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isEdit, setIsEdit] = useState(false);
  const [formData, setFormData] = useState({ id: "", name: "", email: "", role: "Student", status: "Active" });

  const handleOpenAdd = () => {
    setFormData({ id: "", name: "", email: "", role: roles[0] || "Student", status: "Active" });
    setIsEdit(false);
    setShowModal(true);
  };

  const handleOpenEdit = (user, e) => {
    e.stopPropagation();
    setFormData({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role || "Student",
      status: user.status || "Active"
    });
    setIsEdit(true);
    setShowModal(true);
  };

  const handleOpenProfile = (user) => {
    setSelectedUser(user);
    setShowProfileModal(true);
  };

  const handleDelete = (user, e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete user "${user.name}"?`)) {
      onDeleteUser(user.id);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) return;

    if (isEdit) {
      onEditUser(formData);
    } else {
      onAddUser({
        ...formData,
        id: Date.now().toString(),
      });
    }
    setShowModal(false);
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
          const statusVal = user.status || "Active";
          return (
            <div className="user-card" key={user.id} onClick={() => handleOpenProfile(user)}>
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
                <span className="badge-spms badge-spms-completed" style={{ fontSize: "10px", padding: "4px 8px" }}>{statusVal}</span>
              </div>

              <div className="user-card-footer" onClick={(e) => e.stopPropagation()}>
                <button className="btn-spms btn-spms-secondary" style={{ padding: "6px 12px", fontSize: "12px" }} onClick={() => handleOpenProfile(user)}>
                  View Profile
                </button>
                <div style={{ display: "inline-flex", gap: "4px" }}>
                  <button className="btn-spms btn-spms-warning" style={{ padding: "6px", minWidth: "30px" }} onClick={(e) => handleOpenEdit(user, e)}>
                    <Edit2 size={12} />
                  </button>
                  <button className="btn-spms btn-spms-danger" style={{ padding: "6px", minWidth: "30px" }} onClick={(e) => handleDelete(user, e)}>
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
                  <option value="Suspended">Suspended</option>
                </select>
              </div>

              <div className="modal-actions-spms">
                <button type="button" className="btn-spms btn-spms-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-spms btn-spms-primary">
                  {isEdit ? "Update User" : "Add User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Profile Detail Popup Modal */}
      {showProfileModal && selectedUser && (
        <div className="modal-backdrop-spms" onClick={() => { setShowProfileModal(false); setSelectedUser(null); }}>
          <div className="modal-content-spms" style={{ maxWidth: "440px", textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button style={{ background: "none", border: 0, cursor: "pointer", color: "var(--text-secondary)" }} onClick={() => { setShowProfileModal(false); setSelectedUser(null); }}>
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

            <h2 style={{ fontSize: "20px", fontWeight: "800", color: "var(--text-primary)" }}>{selectedUser.name}</h2>
            <div style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "4px" }}>{selectedUser.email}</div>

            <div style={{ display: "flex", gap: "8px", justifyContent: "center", margin: "16px 0 24px" }}>
              <span className="badge-spms" style={getRoleBadgeStyle(selectedUser.role)}>{selectedUser.role}</span>
              <span className="badge-spms badge-spms-completed">{selectedUser.status || "Active"}</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px", borderTop: "1px solid var(--border)", paddingTop: "20px", textAlign: "left" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px" }}>
                <Shield size={16} style={{ color: "var(--primary-secondary)" }} />
                <span><strong>Role Permissions:</strong> System {selectedUser.role} Level</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px" }}>
                <Calendar size={16} style={{ color: "var(--primary-secondary)" }} />
                <span><strong>Account Created:</strong> 2026-06-10</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px" }}>
                <UserCheck size={16} style={{ color: "var(--primary-secondary)" }} />
                <span><strong>Last Session Login:</strong> Active Now</span>
              </div>
            </div>

            <div className="modal-actions-spms" style={{ marginTop: "28px", justifyContent: "center" }}>
              <button type="button" className="btn-spms btn-spms-primary" style={{ width: "100%" }} onClick={() => { setShowProfileModal(false); setSelectedUser(null); }}>
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
