import React, { useState } from "react";
import { Plus, Edit2, Trash2, Search, Eye, Sparkles, FolderPlus } from "lucide-react";
import useModalAccessibility from "./useModalAccessibility";

function getStatusClass(status = "Not Started") {
  const normalized = status.toLowerCase().trim().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  return `badge-spms badge-spms-${normalized}`;
}

export default function ManageProjects({ projects, students, faculty, tasks = [], onAddProject, onEditProject, onDeleteProject, priorityLevels = [] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isEdit, setIsEdit] = useState(false);
  const [formData, setFormData] = useState({
    id: "",
    projectId: "",
    title: "",
    description: "",
    studentId: "",
    facultyId: "",
    status: "Not Started",
    priority: priorityLevels[0]?.name || "Medium",
    score: "",
    remark: ""
  });
  const [operationError, setOperationError] = useState("");
  const [saving, setSaving] = useState(false);

  useModalAccessibility(showModal || showViewModal, () => {
    setShowModal(false);
    setShowViewModal(false);
  });

  const itemsPerPage = 5;

  const handleOpenAdd = () => {
    setFormData({
      id: "",
      projectId: "",
      title: "",
      description: "",
      studentId: students[0]?.id || "",
      facultyId: faculty[0]?.id || "",
      status: "Not Started",
      priority: priorityLevels[0]?.name || "Medium",
      score: "",
      remark: ""
    });
    setIsEdit(false);
    setShowModal(true);
  };

  const handleOpenEdit = (proj, e) => {
    e.stopPropagation();
    setFormData({
      id: proj.id,
      projectId: proj.projectId,
      title: proj.title,
      description: proj.description || "",
      studentId: proj.studentId || "",
      facultyId: proj.facultyId || "",
      status: proj.status || "Not Started",
      priority: proj.priority || priorityLevels[0]?.name || "Medium",
      score: proj.score || "",
      remark: proj.remark || ""
    });
    setIsEdit(true);
    setShowModal(true);
  };

  const handleOpenView = (proj) => {
    setSelectedProject(proj);
    setShowViewModal(true);
  };

  const handleDelete = async (proj, e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete project "${proj.title}"?`)) {
      setOperationError("");
      try {
        await onDeleteProject(proj.id);
      } catch (error) {
        setOperationError(error.message || "Could not delete the project.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;
    setSaving(true);
    setOperationError("");
    try {
      if (isEdit) await onEditProject(formData);
      else await onAddProject({ ...formData, id: Date.now().toString() });
      setShowModal(false);
    } catch (error) {
      setOperationError(error.message || "Could not save the project.");
    } finally {
      setSaving(false);
    }
  };

  const getStudentName = (stuId) => {
    const student = students.find((s) => s.id === stuId);
    return student ? student.name : "None Assigned";
  };

  const getFacultyName = (facId) => {
    const fac = faculty.find((f) => f.id === facId);
    return fac ? fac.name : "None Assigned";
  };

  // Compute progress of tasks for a project
  const getProjectProgress = (projId) => {
    const projTasks = tasks.filter((t) => t.projectId === projId);
    if (!projTasks.length) return 0;
    const completed = projTasks.filter((t) => t.status === "Completed").length;
    return Math.round((completed / projTasks.length) * 100);
  };

  // Filter
  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || (p.priority || "Medium") === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Pagination
  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage) || 1;
  const activePage = Math.min(currentPage, totalPages);
  const indexOfLastItem = activePage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProjects = filteredProjects.slice(indexOfFirstItem, indexOfLastItem);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="crud-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Projects</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "4px" }}>
            Create and track student projects, view real task progress, and assign mentors.
          </p>
        </div>
        <button className="btn-spms btn-spms-primary" onClick={handleOpenAdd}>
          <Plus size={16} /> Add Project
        </button>
      </div>
      {operationError && !showModal && <div role="alert" className="auth-error-message">{operationError}</div>}

      <div className="action-bar">
        <div className="action-bar-left">
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <input
              type="text"
              className="search-input"
              placeholder="Search projects..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              style={{ paddingLeft: "36px" }}
            />
            <Search size={16} style={{ position: "absolute", left: "12px", color: "var(--text-secondary)" }} />
          </div>

          <select
            className="filter-select"
            aria-label="Filter projects by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">All Statuses</option>
            <option value="Not Started">Not Started</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            className="filter-select"
            aria-label="Filter projects by priority"
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">All Priorities</option>
            {priorityLevels.map((level) => (
              <option key={level.id} value={level.name}>{level.name}</option>
            ))}
          </select>
        </div>

        <div style={{ color: "var(--text-secondary)", fontSize: "14px", fontWeight: "600" }}>
          Showing {filteredProjects.length} projects
        </div>
      </div>

      <div className="table-responsive">
        <table className="table-spms">
          <thead>
            <tr>
              <th>Project Details</th>
              <th>Student / Advisor</th>
              <th>Progress</th>
              <th>Priority</th>
              <th>Status</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentProjects.map((proj) => {
              const progressVal = getProjectProgress(proj.id);
              const priorityVal = proj.priority || "Medium";
              return (
                <tr
                  key={proj.id}
                  className="project-table-row"
                  tabIndex={0}
                  aria-label={`View ${proj.title}`}
                  onClick={() => handleOpenView(proj)}
                  onKeyDown={(event) => {
                    if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
                      event.preventDefault();
                      handleOpenView(proj);
                    }
                  }}
                >
                  <td>
                    <strong style={{ fontSize: "14px", color: "var(--primary-dark)" }}>{proj.title}</strong>
                    <p className="muted-text table-note">
                      {proj.description || "No abstract provided."}
                    </p>
                  </td>
                  <td>
                    <div style={{ fontWeight: "600", fontSize: "13px" }}>S: {getStudentName(proj.studentId)}</div>
                    <div style={{ color: "var(--text-secondary)", fontSize: "12px", marginTop: "2px" }}>F: {getFacultyName(proj.facultyId)}</div>
                  </td>
                  <td style={{ width: "160px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <div className="progress-track" style={{ flex: 1, margin: 0, height: "6px" }}>
                        <div className="progress-fill" style={{ width: `${progressVal}%` }} />
                      </div>
                      <span style={{ fontSize: "12px", fontWeight: "700", color: "var(--text-primary)" }}>{progressVal}%</span>
                    </div>
                  </td>
                  <td>
                    <span 
                      className="badge-priority"
                      style={(() => {
                        const level = priorityLevels.find(l => l.name.toLowerCase() === priorityVal.toLowerCase());
                        if (level) {
                          const baseColor = level.color.startsWith("#") ? level.color : "#64748b";
                          return {
                            backgroundColor: `${baseColor}14`,
                            color: baseColor,
                            borderColor: `${baseColor}33`,
                            borderStyle: "solid",
                            borderWidth: "1px",
                            display: "inline-flex",
                            alignItems: "center"
                          };
                        }
                        return {};
                      })()}
                    >
                      {(() => {
                        const level = priorityLevels.find(l => l.name.toLowerCase() === priorityVal.toLowerCase());
                        const baseColor = level ? (level.color.startsWith("#") ? level.color : "#64748b") : "#64748b";
                        return <span style={{ display: "inline-block", width: "6px", height: "6px", borderRadius: "50%", backgroundColor: baseColor, marginRight: "6px" }} />;
                      })()}
                      {priorityVal}
                    </span>
                  </td>
                  <td>
                    <span className={getStatusClass(proj.status)}>
                      {proj.status}
                    </span>
                  </td>
                  <td style={{ textAlign: "right" }} onClick={(e) => e.stopPropagation()}>
                    <div className="project-row-actions">
                      <button type="button" className="btn-spms btn-spms-secondary project-action-btn" aria-label={`View ${proj.title}`} onClick={() => handleOpenView(proj)}>
                        <Eye size={13} /> View
                      </button>
                      <button type="button" className="btn-spms btn-spms-warning project-action-btn" aria-label={`Edit ${proj.title}`} onClick={(e) => handleOpenEdit(proj, e)}>
                        <Edit2 size={13} /> Edit
                      </button>
                      <button type="button" className="btn-spms btn-spms-danger project-action-btn" aria-label={`Delete ${proj.title}`} onClick={(e) => handleDelete(proj, e)}>
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {filteredProjects.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Sparkles size={32} />
          </div>
          <h3>No Projects Found</h3>
          <p>We couldn't find any projects matching your search term or filter parameters.</p>
          <button className="btn-spms btn-spms-primary" onClick={handleOpenAdd}>
            <FolderPlus size={16} /> Create New Project
          </button>
        </div>
      )}

      {filteredProjects.length > itemsPerPage && (
        <div className="pagination-spms">
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
            <button
              key={pageNumber}
              type="button"
              className={`pagination-btn ${activePage === pageNumber ? "active" : ""}`}
              aria-current={activePage === pageNumber ? "page" : undefined}
              aria-label={`Go to page ${pageNumber}`}
              onClick={() => paginate(pageNumber)}
            >
              {pageNumber}
            </button>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-backdrop-spms" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowModal(false); }}>
          <section className="modal-content-spms" role="dialog" aria-modal="true" aria-labelledby="project-form-title">
            <h2 className="modal-title" id="project-form-title">{isEdit ? "Edit Project Details" : "Create New Project"}</h2>
            {operationError && <div role="alert" className="auth-error-message">{operationError}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group-spms">
                <label htmlFor="projTitle">Project Title</label>
                <input
                  id="projTitle"
                  type="text"
                  className="form-control-spms"
                  placeholder="e.g. Student Project Management System"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group-spms">
                <label htmlFor="projDesc">Abstract / Description</label>
                <textarea
                  id="projDesc"
                  className="form-control-spms"
                  placeholder="Provide brief outline..."
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{ resize: "vertical" }}
                />
              </div>

              <div className="form-group-spms">
                <label htmlFor="projStudent">Assign Student</label>
                <select
                  id="projStudent"
                  className="form-control-spms"
                  value={formData.studentId}
                  onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                >
                  <option value="">None Assigned</option>
                  {students.map((stu) => (
                    <option key={stu.id} value={stu.id}>
                      {stu.name} ({stu.rollNo})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group-spms">
                <label htmlFor="projFaculty">Faculty Advisor</label>
                <select
                  id="projFaculty"
                  className="form-control-spms"
                  value={formData.facultyId}
                  onChange={(e) => setFormData({ ...formData, facultyId: e.target.value })}
                >
                  <option value="">None Assigned</option>
                  {faculty.map((fac) => (
                    <option key={fac.id} value={fac.id}>
                      {fac.name} - {fac.dept}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group-spms">
                <label htmlFor="projPriority">Priority Level</label>
                <select
                  id="projPriority"
                  className="form-control-spms"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                >
                  {priorityLevels.map((level) => (
                    <option key={level.id} value={level.name}>{level.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group-spms">
                <label htmlFor="projStatus">Project Status</label>
                <select
                  id="projStatus"
                  className="form-control-spms"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div className="modal-actions-spms">
                <button type="button" className="btn-spms btn-spms-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-spms btn-spms-primary" disabled={saving}>
                  {saving ? "Saving…" : isEdit ? "Update Project" : "Add Project"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* View Details Modal */}
      {showViewModal && selectedProject && (
        <div className="modal-backdrop-spms" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowViewModal(false); }}>
          <section className="modal-content-spms project-details-modal" role="dialog" aria-modal="true" aria-labelledby="project-details-title">
            <h2 className="modal-title" id="project-details-title">Project Details</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div>
                <span className="task-drawer-label">Project Title</span>
                <div style={{ fontSize: "16px", fontWeight: "700", color: "var(--primary-dark)" }}>{selectedProject.title}</div>
              </div>

              <div>
                <span className="task-drawer-label">Description / Abstract</span>
                <p style={{ fontSize: "14px", lineHeight: "1.5", color: "var(--text-primary)" }}>{selectedProject.description || "No description provided."}</p>
              </div>

              <div className="project-detail-people">
                <div>
                  <span className="task-drawer-label">Student Name</span>
                  <div className="task-drawer-value">{getStudentName(selectedProject.studentId)}</div>
                </div>
                <div>
                  <span className="task-drawer-label">Faculty Advisor</span>
                  <div className="task-drawer-value">{getFacultyName(selectedProject.facultyId)}</div>
                </div>
              </div>

              <div className="project-detail-metadata">
                <div>
                  <span className="task-drawer-label">Status</span>
                  <div>
                    <span className={getStatusClass(selectedProject.status)}>
                      {selectedProject.status}
                    </span>
                  </div>
                </div>
                <div>
                  <span className="task-drawer-label">Priority</span>
                  <div>
                    <span 
                      className="badge-priority"
                      style={(() => {
                        const prio = selectedProject.priority || "Medium";
                        const level = priorityLevels.find(l => l.name.toLowerCase() === prio.toLowerCase());
                        if (level) {
                          const baseColor = level.color.startsWith("#") ? level.color : "#64748b";
                          return {
                            backgroundColor: `${baseColor}14`,
                            color: baseColor,
                            borderColor: `${baseColor}33`,
                            borderStyle: "solid",
                            borderWidth: "1px",
                            display: "inline-flex",
                            alignItems: "center"
                          };
                        }
                        return {};
                      })()}
                    >
                      {(() => {
                        const prio = selectedProject.priority || "Medium";
                        const level = priorityLevels.find(l => l.name.toLowerCase() === prio.toLowerCase());
                        const baseColor = level ? (level.color.startsWith("#") ? level.color : "#64748b") : "#64748b";
                        return <span style={{ display: "inline-block", width: "6px", height: "6px", borderRadius: "50%", backgroundColor: baseColor, marginRight: "6px" }} />;
                      })()}
                      {selectedProject.priority || "Medium"}
                    </span>
                  </div>
                </div>
                <div>
                  <span className="task-drawer-label">Evaluation Grade</span>
                  <div>
                    {selectedProject.score ? (
                      <span className={`badge-grade badge-grade-${selectedProject.score.toLowerCase().replace("+", "plus")}`}>
                        {selectedProject.score}
                      </span>
                    ) : (
                      <span style={{ fontSize: "12px", fontStyle: "italic", color: "var(--text-secondary)" }}>Not Graded</span>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <span className="task-drawer-label">Task Progress Rate</span>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "4px" }}>
                  <div className="progress-track" style={{ flex: 1, margin: 0, height: "8px" }}>
                    <div className="progress-fill" style={{ width: `${getProjectProgress(selectedProject.id)}%` }} />
                  </div>
                  <span style={{ fontSize: "13px", fontWeight: "700" }}>{getProjectProgress(selectedProject.id)}%</span>
                </div>
              </div>

              {selectedProject.remark && (
                <div className="task-drawer-remarks-box">
                  <span className="task-drawer-label">Faculty Advisor Remarks</span>
                  <p style={{ fontSize: "13px", color: "var(--text-primary)", marginTop: "4px" }}>{selectedProject.remark}</p>
                </div>
              )}
            </div>

            <div className="modal-actions-spms" style={{ marginTop: "24px" }}>
              <button type="button" className="btn-spms btn-spms-primary" onClick={() => setShowViewModal(false)}>
                Close Details
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
