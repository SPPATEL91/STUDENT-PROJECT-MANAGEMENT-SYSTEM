import React, { useState } from "react";
import { Plus, Edit2, Trash2, Search } from "lucide-react";
import useModalAccessibility from "./useModalAccessibility";

export default function ManageFaculty({ faculty, onAddFaculty, onEditFaculty, onDeleteFaculty }) {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  useModalAccessibility(showModal, () => setShowModal(false));
  const [isEdit, setIsEdit] = useState(false);
  const [formData, setFormData] = useState({ id: "", name: "", dept: "", designation: "Assistant Professor" });

  const handleOpenAdd = () => {
    setFormData({ id: "", name: "", dept: "", designation: "Assistant Professor" });
    setIsEdit(false);
    setShowModal(true);
  };

  const handleOpenEdit = (f) => {
    setFormData(f);
    setIsEdit(true);
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.dept.trim() || !formData.designation.trim()) return;

    if (isEdit) {
      onEditFaculty(formData);
    } else {
      onAddFaculty({
        ...formData,
        id: Date.now().toString(),
      });
    }
    setShowModal(false);
  };

  const filteredFaculty = faculty.filter(
    (f) =>
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.dept.toLowerCase().includes(search.toLowerCase()) ||
      f.designation.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="crud-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Faculty</h1>
          <p style={{ color: "#6b7280", fontSize: "14px", margin: "4px 0 0 0" }}>
            Add, update, or remove faculty members and configure their designations.
          </p>
        </div>
        <button className="btn-spms btn-spms-primary" onClick={handleOpenAdd}>
          <Plus size={16} /> Add Faculty
        </button>
      </div>

      <div className="action-bar">
        <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
          <input
            type="text"
            className="search-input"
            placeholder="Search by name, department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: "36px", width: "280px" }}
          />
          <Search size={16} style={{ position: "absolute", left: "12px", color: "#64748b" }} />
        </div>
        <div style={{ color: "#64748b", fontSize: "14px" }}>
          Showing {filteredFaculty.length} of {faculty.length} faculty members
        </div>
      </div>

      <div className="table-responsive">
        <table className="table-spms">
          <thead>
            <tr>
              <th>Name</th>
              <th>Department</th>
              <th>Designation</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredFaculty.map((f) => (
              <tr key={f.id}>
                <td style={{ fontWeight: "600", color: "#353535" }}>{f.name}</td>
                <td>{f.dept}</td>
                <td>
                  <span className="badge-spms" style={{ background: "rgba(59, 130, 246, 0.12)", color: "#3b82f6" }}>
                    {f.designation}
                  </span>
                </td>
                <td style={{ textAlign: "right" }}>
                  <div style={{ display: "inline-flex", gap: "8px" }}>
                    <button 
                      className="btn-spms btn-spms-warning" 
                      style={{ padding: "6px 10px" }}
                      onClick={() => handleOpenEdit(f)}
                    >
                      <Edit2 size={14} /> Edit
                    </button>
                    <button 
                      className="btn-spms btn-spms-danger" 
                      style={{ padding: "6px 10px" }}
                      onClick={() => {
                        if (window.confirm(`Are you sure you want to delete faculty member "${f.name}"?`)) {
                          onDeleteFaculty(f.id);
                        }
                      }}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredFaculty.length === 0 && (
              <tr>
                <td colSpan="4" style={{ textAlign: "center", color: "#64748b", padding: "24px" }}>
                  No faculty records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop-spms">
          <div className="modal-content-spms">
            <h2 className="modal-title">{isEdit ? "Edit Faculty Record" : "Add Faculty Record"}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group-spms">
                <label htmlFor="facultyName">Full Name</label>
                <input
                  id="facultyName"
                  type="text"
                  className="form-control-spms"
                  placeholder="e.g. Prof.Madhuresh Fichadiya"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group-spms">
                <label htmlFor="facultyDept">Department</label>
                <input
                  id="facultyDept"
                  type="text"
                  className="form-control-spms"
                  placeholder="e.g. Computer Engineering"
                  value={formData.dept}
                  onChange={(e) => setFormData({ ...formData, dept: e.target.value })}
                  required
                />
              </div>

              <div className="form-group-spms">
                <label htmlFor="facultyDesignation">Designation</label>
                <select
                  id="facultyDesignation"
                  className="form-control-spms"
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                >
                  <option value="Head of Department">Head of Department (HOD)</option>
                  <option value="Professor">Professor</option>
                  <option value="Associate Professor">Associate Professor</option>
                  <option value="Assistant Professor">Assistant Professor</option>
                  <option value="Lecturer">Lecturer</option>
                </select>
              </div>

              <div className="modal-actions-spms">
                <button 
                  type="button" 
                  className="btn-spms btn-spms-secondary" 
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-spms btn-spms-primary">
                  {isEdit ? "Update Record" : "Add Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
