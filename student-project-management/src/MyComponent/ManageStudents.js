import React, { useState } from "react";
import { Plus, Edit2, Trash2, Search } from "lucide-react";
import useModalAccessibility from "./useModalAccessibility";

export default function ManageStudents({ students, projects, onAddStudent, onEditStudent, onDeleteStudent, readOnly = false }) {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  useModalAccessibility(showModal, () => setShowModal(false));
  const [isEdit, setIsEdit] = useState(false);
  const [formData, setFormData] = useState({ id: "", name: "", rollNo: "", projectId: "" });

  const handleOpenAdd = () => {
    setFormData({ id: "", name: "", rollNo: "", projectId: "none" });
    setIsEdit(false);
    setShowModal(true);
  };

  const handleOpenEdit = (student) => {
    setFormData({
      id: student.id,
      name: student.name,
      rollNo: student.rollNo,
      projectId: student.projectId || "none"
    });
    setIsEdit(true);
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.rollNo.trim()) return;

    const formattedStudent = {
      ...formData,
      projectId: formData.projectId === "none" ? "" : formData.projectId
    };

    if (isEdit) {
      onEditStudent(formattedStudent);
    } else {
      onAddStudent({
        ...formattedStudent,
        id: Date.now().toString(),
      });
    }
    setShowModal(false);
  };

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.rollNo.toLowerCase().includes(search.toLowerCase())
  );

  const getProjectTitle = (projId) => {
    if (!projId) return "None Assigned";
    const proj = projects.find((p) => p.id === projId);
    return proj ? proj.title : "Unknown Project";
  };

  return (
    <div className="crud-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Students</h1>
          <p style={{ color: "#6b7280", fontSize: "14px", margin: "4px 0 0 0" }}>
            Add, update, or remove students and assign them to project teams.
          </p>
        </div>
        {!readOnly && <button className="btn-spms btn-spms-primary" onClick={handleOpenAdd}>
          <Plus size={16} /> Add Student
        </button>}
      </div>

      <div className="action-bar">
        <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
          <input
            type="text"
            className="search-input"
            placeholder="Search by name or roll number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: "36px", width: "280px" }}
          />
          <Search size={16} style={{ position: "absolute", left: "12px", color: "#64748b" }} />
        </div>
        <div style={{ color: "#64748b", fontSize: "14px" }}>
          Showing {filteredStudents.length} of {students.length} students
        </div>
      </div>

      <div className="table-responsive">
        <table className="table-spms">
          <thead>
            <tr>
              <th>Roll Number</th>
              <th>Name</th>
              <th>Assigned Project</th>
              {!readOnly && <th style={{ textAlign: "right" }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((student) => (
              <tr key={student.id}>
                <td style={{ fontWeight: "600", color: "#284b63" }}>{student.rollNo}</td>
                <td style={{ fontWeight: "500", color: "#353535" }}>{student.name}</td>
                <td>
                  <span 
                    className="badge-spms" 
                    style={{
                      background: student.projectId ? "rgba(20, 184, 166, 0.12)" : "rgba(100, 116, 139, 0.12)",
                      color: student.projectId ? "#3c6e71" : "#64748b"
                    }}
                  >
                    {getProjectTitle(student.projectId)}
                  </span>
                </td>
                {!readOnly && <td style={{ textAlign: "right" }}>
                  <div style={{ display: "inline-flex", gap: "8px" }}>
                    <button 
                      className="btn-spms btn-spms-warning" 
                      style={{ padding: "6px 10px" }}
                      onClick={() => handleOpenEdit(student)}
                    >
                      <Edit2 size={14} /> Edit
                    </button>
                    <button 
                      className="btn-spms btn-spms-danger" 
                      style={{ padding: "6px 10px" }}
                      onClick={() => {
                        if (window.confirm(`Are you sure you want to delete student "${student.name}"?`)) {
                          onDeleteStudent(student.id);
                        }
                      }}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </td>}
              </tr>
            ))}
            {filteredStudents.length === 0 && (
              <tr>
                <td colSpan={readOnly ? 3 : 4} style={{ textAlign: "center", color: "#64748b", padding: "24px" }}>
                  No students found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop-spms">
          <div className="modal-content-spms">
            <h2 className="modal-title">{isEdit ? "Edit Student Record" : "Add Student Record"}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group-spms">
                <label htmlFor="studentRollNo">Roll Number / Student ID</label>
                <input
                  id="studentRollNo"
                  type="text"
                  className="form-control-spms"
                  placeholder="e.g. 21BCE045"
                  value={formData.rollNo}
                  onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                  required
                />
              </div>

              <div className="form-group-spms">
                <label htmlFor="studentName">Full Name</label>
                <input
                  id="studentName"
                  type="text"
                  className="form-control-spms"
                  placeholder="e.g. Devis Lakkad"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group-spms">
                <label htmlFor="studentProject">Assign Project</label>
                <select
                  id="studentProject"
                  className="form-control-spms"
                  value={formData.projectId}
                  onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                >
                  <option value="none">None Assigned</option>
                  {projects.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      {proj.title}
                    </option>
                  ))}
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
                  {isEdit ? "Update Student" : "Add Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
