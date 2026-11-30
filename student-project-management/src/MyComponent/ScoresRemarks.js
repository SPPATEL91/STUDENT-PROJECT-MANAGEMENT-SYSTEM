import React, { useState } from "react";
import { Award, Search } from "lucide-react";
import useModalAccessibility from "./useModalAccessibility";

export default function ScoresRemarks({ projects, students, faculty, onUpdateGrade }) {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  useModalAccessibility(showModal, () => setShowModal(false));
  const [activeProject, setActiveProject] = useState(null);
  const [formData, setFormData] = useState({ score: "", remark: "" });

  const handleOpenGrade = (proj) => {
    setActiveProject(proj);
    setFormData({
      score: proj.score || "A+",
      remark: proj.remark || ""
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!activeProject) return;

    onUpdateGrade(activeProject.id, formData.score, formData.remark);
    setShowModal(false);
    setActiveProject(null);
  };

  const filteredProjects = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      getStudentName(p.studentId).toLowerCase().includes(search.toLowerCase())
  );

  function getStudentName(stuId) {
    const student = students.find((s) => s.id === stuId);
    return student ? student.name : "None Assigned";
  }

  function getFacultyName(facId) {
    const fac = faculty.find((f) => f.id === facId);
    return fac ? fac.name : "None Assigned";
  }

  const getGradeBadgeClass = (g) => {
    if (!g) return "";
    return `badge-grade badge-grade-${g.toLowerCase().replace("+", "plus")}`;
  };

  return (
    <div className="crud-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Project Evaluation & Grading</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "4px" }}>
            Review students' final submissions, assign academic grades, and add qualitative feedback remarks.
          </p>
        </div>
      </div>

      <div className="action-bar">
        <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
          <input
            type="text"
            className="search-input"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: "36px", width: "280px" }}
          />
          <Search size={16} style={{ position: "absolute", left: "12px", color: "var(--text-secondary)" }} />
        </div>
        <div style={{ color: "var(--text-secondary)", fontSize: "14px", fontWeight: "600" }}>
          Total Graded: {projects.filter((p) => p.score).length} of {projects.length}
        </div>
      </div>

      <div className="table-responsive">
        <table className="table-spms">
          <thead>
            <tr>
              <th>Project Title</th>
              <th>Student</th>
              <th>Faculty Advisor</th>
              <th>Academic Grade</th>
              <th>Feedback Remarks</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProjects.map((proj) => {
              const isGraded = !!proj.score;
              return (
                <tr key={proj.id}>
                  <td style={{ fontWeight: "600", color: "var(--text-primary)" }}>{proj.title}</td>
                  <td style={{ fontWeight: "500" }}>{getStudentName(proj.studentId)}</td>
                  <td>{getFacultyName(proj.facultyId)}</td>
                  <td>
                    {isGraded ? (
                      <span className={getGradeBadgeClass(proj.score)}>
                        {proj.score}
                      </span>
                    ) : (
                      <span style={{ color: "var(--text-secondary)", fontStyle: "italic", fontSize: "13px" }}>Not Graded</span>
                    )}
                  </td>
                  <td>
                    <span style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
                      {proj.remark || <span style={{ color: "var(--text-secondary)", fontStyle: "italic" }}>No feedback comments</span>}
                    </span>
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <button 
                      className="btn-spms btn-spms-primary" 
                      style={{ padding: "6px 12px", fontSize: "13px" }}
                      onClick={() => handleOpenGrade(proj)}
                    >
                      <Award size={14} /> {isGraded ? "Edit Grade" : "Evaluate"}
                    </button>
                  </td>
                </tr>
              );
            })}
            {filteredProjects.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", color: "#64748b", padding: "24px" }}>
                  No projects found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && activeProject && (
        <div className="modal-backdrop-spms">
          <div className="modal-content-spms">
            <h2 className="modal-title">Evaluate Submission</h2>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginBottom: "18px", fontWeight: "500" }}>
              Project: <span style={{ color: "var(--primary-dark)", fontWeight: "700" }}>{activeProject.title}</span>
            </p>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group-spms">
                <label htmlFor="evalGrade">Select Academic Grade</label>
                <select
                  id="evalGrade"
                  className="form-control-spms"
                  value={formData.score}
                  onChange={(e) => setFormData({ ...formData, score: e.target.value })}
                  required
                >
                  <option value="A+">A+ (Excellent / Green)</option>
                  <option value="A">A (Very Good / Emerald)</option>
                  <option value="B+">B+ (Good / Blue)</option>
                  <option value="B">B (Above Average / Cyan)</option>
                  <option value="C">C (Average / Orange)</option>
                  <option value="D">D (Pass / Red)</option>
                  <option value="E">E (Fail / Dark Red)</option>
                </select>
              </div>

              <div className="form-group-spms" style={{ marginTop: "16px" }}>
                <label htmlFor="evalRemark">Faculty Remarks & Review Comments</label>
                <textarea
                  id="evalRemark"
                  className="form-control-spms"
                  placeholder="Provide brief outline on thesis review, modules built, and defense evaluation..."
                  rows={4}
                  value={formData.remark}
                  onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                  style={{ resize: "vertical" }}
                  required
                />
              </div>

              <div className="modal-actions-spms" style={{ marginTop: "24px" }}>
                <button 
                  type="button" 
                  className="btn-spms btn-spms-secondary" 
                  onClick={() => {
                    setShowModal(false);
                    setActiveProject(null);
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-spms btn-spms-primary" style={{ background: "var(--primary-secondary)" }}>
                  Submit Evaluation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
