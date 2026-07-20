import React, { useState } from "react";
import { Trash2, Plus } from "lucide-react";

export default function ManageRoles({ roles, onAddRole, onDeleteRole }) {
  const [newRole, setNewRole] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newRole.trim()) return;
    if (roles.includes(newRole.trim())) {
      alert("Role already exists!");
      return;
    }
    onAddRole(newRole.trim());
    setNewRole("");
    setShowAddModal(false);
  };

  return (
    <div className="crud-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage System Roles</h1>
          <p style={{ color: "#6b7280", fontSize: "14px", margin: "4px 0 0 0" }}>
            Configure and maintain the access levels in SPMS.
          </p>
        </div>
        <button className="btn-spms btn-spms-primary" onClick={() => setShowAddModal(true)}>
          <Plus size={16} /> Add Role
        </button>
      </div>

      <div className="table-responsive">
        <table className="table-spms">
          <thead>
            <tr>
              <th>Role Name</th>
              <th>Status</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role}>
                <td style={{ fontWeight: "600", color: "#353535" }}>{role}</td>
                <td>
                  <span className="badge-spms badge-spms-completed">Active</span>
                </td>
                <td style={{ textAlign: "right" }}>
                  {["Admin", "Faculty", "Student"].includes(role) ? (
                    <span style={{ color: "#64748b", fontSize: "12px", fontStyle: "italic" }}>System Protected</span>
                  ) : (
                    <button 
                      className="btn-spms btn-spms-danger" 
                      style={{ padding: "6px 10px" }}
                      onClick={() => {
                        if (window.confirm(`Are you sure you want to delete the role "${role}"?`)) {
                          onDeleteRole(role);
                        }
                      }}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="modal-backdrop-spms">
          <div className="modal-content-spms">
            <h2 className="modal-title">Create New Role</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group-spms">
                <label htmlFor="roleName">Role Name</label>
                <input
                  id="roleName"
                  type="text"
                  className="form-control-spms"
                  placeholder="e.g. Project Coordinator"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              <div className="modal-actions-spms">
                <button 
                  type="button" 
                  className="btn-spms btn-spms-secondary" 
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-spms btn-spms-primary">
                  Create Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
