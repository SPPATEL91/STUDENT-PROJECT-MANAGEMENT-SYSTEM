import React, { useState } from "react";
import { Plus, Edit2, Trash2, Search, Eye, Sparkles, X } from "lucide-react";
import "./ManageTasks.css";
import useModalAccessibility from "./useModalAccessibility";

export default function ManageTasks({ tasks, projects, onAddTask, onEditTask, onDeleteTask, onToggleTaskStatus, userRole = "Admin", priorityLevels = [], onViewChange }) {
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showDrawer, setShowDrawer] = useState(false);
  const [operationError, setOperationError] = useState("");
  const [saving, setSaving] = useState(false);
  useModalAccessibility(showModal || showDrawer, () => {
    setShowModal(false);
    setShowDrawer(false);
    setSelectedTask(null);
  });

  const [formData, setFormData] = useState({
    id: "",
    title: "",
    projectId: "",
    dueDate: "",
    status: "Pending",
    priority: priorityLevels[0]?.name || "Medium",
    studentRemark: "",
    facultyRemark: "",
    grade: ""
  });

  const todayStr = "2026-07-14";

  const handleOpenAdd = () => {
    setFormData({
      id: "",
      title: "",
      projectId: projects[0]?.id || "",
      dueDate: new Date().toISOString().split("T")[0],
      status: "Pending",
      priority: priorityLevels[0]?.name || "Medium",
      studentRemark: "",
      facultyRemark: "",
      grade: ""
    });
    setIsEdit(false);
    setShowModal(true);
  };

  const handleOpenEdit = (task, e) => {
    if (e) e.stopPropagation();
    setFormData({
      id: task.id,
      title: task.title,
      projectId: task.projectId,
      dueDate: task.dueDate,
      status: task.status || "Pending",
      priority: task.priority || priorityLevels[0]?.name || "Medium",
      studentRemark: task.studentRemark || "",
      facultyRemark: task.facultyRemark || "",
      grade: task.grade || ""
    });
    setIsEdit(true);
    setShowModal(true);
  };

  const handleOpenDrawer = (task) => {
    setSelectedTask({
      ...task,
      priority: task.priority || priorityLevels[0]?.name || "Medium",
      status: task.status || "Pending",
      studentRemark: task.studentRemark || "",
      facultyRemark: task.facultyRemark || "",
      grade: task.grade || ""
    });
    setShowDrawer(true);
  };

  const handleDrawerSave = async (e) => {
    e.preventDefault();
    if (!selectedTask) return;
    setSaving(true);
    setOperationError("");
    try {
      await onEditTask(selectedTask);
      setShowDrawer(false);
      setSelectedTask(null);
    } catch (error) {
      setOperationError(error.message || "Could not update this task.");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.projectId) return;
    setSaving(true);
    setOperationError("");
    try {
      if (isEdit) await onEditTask(formData);
      else await onAddTask({ ...formData, id: Date.now().toString() });
      setShowModal(false);
    } catch (error) {
      setOperationError(error.message || "Could not save this task.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (task, e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete task "${task.title}"?`)) {
      setOperationError("");
      try {
        await onDeleteTask(task.id);
      } catch (error) {
        setOperationError(error.message || "Could not delete this task.");
      }
    }
  };

  function getProjectTitle(projId) {
    const proj = projects.find((p) => p.id === projId);
    return proj ? proj.title : "Unknown Project";
  }

  // Overdue status check
  const getDeadlineInfo = (task) => {
    if (task.status === "Completed") {
      return { text: "Completed", isOverdue: false };
    }
    if (!task.dueDate) {
      return { text: "No due date", isOverdue: false };
    }
    const dueTime = new Date(task.dueDate).getTime();
    const todayTime = new Date(todayStr).getTime();
    const diffTime = dueTime - todayTime;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { text: `Overdue by ${Math.abs(diffDays)}d`, isOverdue: true };
    } else if (diffDays === 0) {
      return { text: "Due Today", isOverdue: false, warning: true };
    } else {
      return { text: `${diffDays}d remaining`, isOverdue: false };
    }
  };

  // Filters
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      getProjectTitle(t.projectId).toLowerCase().includes(search.toLowerCase());

    const matchesProject = projectFilter === "all" || t.projectId === projectFilter;
    const matchesPriority = priorityFilter === "all" || (t.priority || "Medium") === priorityFilter;

    return matchesSearch && matchesProject && matchesPriority;
  });

  const displayTasks = [...filteredTasks];
  if (userRole === "Student") {
    displayTasks.sort((a, b) => {
      const idxA = priorityLevels.findIndex(p => p.name.toLowerCase() === (a.priority || "Medium").toLowerCase());
      const idxB = priorityLevels.findIndex(p => p.name.toLowerCase() === (b.priority || "Medium").toLowerCase());
      const rankA = idxA === -1 ? priorityLevels.length : idxA;
      const rankB = idxB === -1 ? priorityLevels.length : idxB;
      return rankA - rankB; // Highest priority (index 0) comes first
    });
  }

  const getGradeBadgeClass = (g) => {
    if (!g) return "";
    return `badge-grade badge-grade-${g.toLowerCase().replace("+", "plus")}`;
  };

  return (
    <div className="spms-tasks-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Task Management</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "4px" }}>
            Plan project tasks, track progress rates, view deadline alerts, and add evaluation reviews.
          </p>
        </div>
        {userRole !== "Student" && (
          <div style={{ display: "inline-flex", gap: "10px" }}>
            {onViewChange && (
              <button className="btn-spms btn-spms-secondary" onClick={() => onViewChange("priorities")}>
                <Sparkles size={16} /> Customize Priorities
              </button>
            )}
            <button className="btn-spms btn-spms-primary" onClick={handleOpenAdd}>
              <Plus size={16} /> Add Task
            </button>
          </div>
        )}
      </div>
      {operationError && <div role="alert" className="auth-error-message">{operationError}</div>}

      <div className="action-bar">
        <div className="action-bar-left">
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <input
              type="text"
              className="search-input"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Search size={16} style={{ position: "absolute", left: "12px", color: "var(--text-secondary)" }} />
          </div>

          <select className="filter-select" value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)}>
            <option value="all">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>

          <select className="filter-select" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
            <option value="all">All Priorities</option>
            {priorityLevels.map((level) => (
              <option key={level.id} value={level.name}>{level.name}</option>
            ))}
          </select>
        </div>
        <div style={{ color: "var(--text-secondary)", fontSize: "14px", fontWeight: "600" }}>
          Showing {filteredTasks.length} of {tasks.length} tasks
        </div>
      </div>

      {/* TABLE VIEW */}
      <div className="table-responsive">
        <table className="table-spms">
          <thead>
            <tr>
              <th style={{ width: "50px" }}>#</th>
              <th>Task Name</th>
              <th>Project Name</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Due Date</th>
              <th>Deadline Alert</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {displayTasks.map((task, idx) => {
              const dl = getDeadlineInfo(task);
              const isDone = task.status === "Completed";
              const isRejected = task.status === "Rejected";
              const prio = task.priority || "Medium";
              return (
                <tr key={task.id} onClick={() => handleOpenDrawer(task)} style={{ cursor: "pointer" }}>
                  <td style={{ fontWeight: "600", color: "var(--text-secondary)", width: "50px" }}>{idx + 1}</td>
                  <td>
                    <span style={{ fontWeight: "600", textDecoration: isDone ? "line-through" : "none", color: isDone ? "var(--text-secondary)" : "var(--text-primary)" }}>
                      {task.title}
                    </span>
                    {task.grade && (
                      <span className={`badge-grade-indicator ${getGradeBadgeClass(task.grade)}`} style={{ marginLeft: "8px" }}>
                        {task.grade}
                      </span>
                    )}
                  </td>
                  <td>{getProjectTitle(task.projectId)}</td>
                  <td>
                    <span 
                      className="badge-priority"
                      style={(() => {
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
                        const level = priorityLevels.find(l => l.name.toLowerCase() === prio.toLowerCase());
                        const baseColor = level ? (level.color.startsWith("#") ? level.color : "#64748b") : "#64748b";
                        return <span style={{ display: "inline-block", width: "6px", height: "6px", borderRadius: "50%", backgroundColor: baseColor, marginRight: "6px" }} />;
                      })()}
                      {prio}
                    </span>
                  </td>
                  <td onClick={(e) => e.stopPropagation()} style={{ width: "140px" }}>
                    <select
                      className={`status-select status-${(task.status || "Pending").toLowerCase().replace(" ", "-")}`}
                      value={task.status || "Pending"}
                      onChange={(e) => {
                        const updatedTask = { ...task, status: e.target.value };
                        onEditTask(updatedTask);
                      }}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </td>
                  <td>{task.dueDate}</td>
                  <td>
                    <span className={`badge-spms badge-spms-${isDone ? "completed" : isRejected ? "rejected" : dl.isOverdue ? "pending" : "in-progress"}`} style={{ background: isRejected ? "rgba(220,38,38,0.1)" : dl.isOverdue ? "rgba(220,38,38,0.1)" : "", color: isRejected ? "var(--danger)" : dl.isOverdue ? "var(--danger)" : "" }}>
                      {isRejected ? "Rejected" : dl.text}
                    </span>
                  </td>
                  <td style={{ textAlign: "right" }} onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: "inline-flex", gap: "6px" }}>
                      <button className="btn-spms btn-spms-secondary" style={{ padding: "6px 10px" }} onClick={() => handleOpenDrawer(task)} title="View Details">
                        <Eye size={12} />
                      </button>
                      {userRole !== "Student" && (
                        <>
                          <button className="btn-spms btn-spms-warning" style={{ padding: "6px 10px" }} onClick={(e) => handleOpenEdit(task, e)} title="Edit Task">
                            <Edit2 size={12} />
                          </button>
                          <button className="btn-spms btn-spms-danger" style={{ padding: "6px 10px" }} onClick={(e) => handleDelete(task, e)} title="Delete Task">
                            <Trash2 size={12} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {displayTasks.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Sparkles size={32} />
          </div>
          <h3>No Tasks Found</h3>
          <p>No tasks are matching your search parameters or filter rules.</p>
        </div>
      )}

      {/* Slide-out Task Drawer */}
      {showDrawer && selectedTask && (
        <div className="task-drawer-backdrop" onClick={() => { setShowDrawer(false); setSelectedTask(null); }}>
          <div className="task-drawer-content" onClick={(e) => e.stopPropagation()}>
            <div className="task-drawer-header">
              <div>
                <span className="task-drawer-label">Task Drawer</span>
                <h2 className="page-title" style={{ fontSize: "20px" }}>{selectedTask.title}</h2>
              </div>
              <button className="task-drawer-close" onClick={() => { setShowDrawer(false); setSelectedTask(null); }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleDrawerSave} className="task-drawer-body">
              {operationError && <div role="alert" className="auth-error-message">{operationError}</div>}
              <div className="task-drawer-section">
                <span className="task-drawer-label">Associated Project</span>
                <div className="task-drawer-value">{getProjectTitle(selectedTask.projectId)}</div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "20px" }}>
                <div className="form-group-spms" style={{ margin: 0 }}>
                  <label htmlFor="drawerStatus">Task Status</label>
                  <select
                    id="drawerStatus"
                    className="form-control-spms"
                    value={selectedTask.status}
                    onChange={(e) => setSelectedTask({ ...selectedTask, status: e.target.value })}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div className="form-group-spms" style={{ margin: 0 }}>
                  <label htmlFor="drawerPriority">Priority</label>
                  <select
                    id="drawerPriority"
                    className="form-control-spms"
                    value={selectedTask.priority}
                    onChange={(e) => setSelectedTask({ ...selectedTask, priority: e.target.value })}
                  >
                    {priorityLevels.map((level) => (
                      <option key={level.id} value={level.name}>{level.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group-spms">
                <label htmlFor="drawerDueDate">Due Date</label>
                <input
                  id="drawerDueDate"
                  type="date"
                  className="form-control-spms"
                  value={selectedTask.dueDate}
                  onChange={(e) => setSelectedTask({ ...selectedTask, dueDate: e.target.value })}
                />
              </div>

              <div className="form-group-spms">
                <label htmlFor="drawerStudentRemark">Student Remarks</label>
                <textarea
                  id="drawerStudentRemark"
                  className="form-control-spms"
                  placeholder="Student notes or updates..."
                  rows={2}
                  value={selectedTask.studentRemark}
                  onChange={(e) => setSelectedTask({ ...selectedTask, studentRemark: e.target.value })}
                  style={{ resize: "vertical" }}
                />
              </div>

              <div className="form-group-spms">
                <label htmlFor="drawerFacultyRemark">Faculty Remarks</label>
                <textarea
                  id="drawerFacultyRemark"
                  className="form-control-spms"
                  placeholder="Mentor suggestions or feedback..."
                  rows={2}
                  value={selectedTask.facultyRemark}
                  onChange={(e) => setSelectedTask({ ...selectedTask, facultyRemark: e.target.value })}
                  style={{ resize: "vertical" }}
                  disabled={userRole === "Student"}
                />
              </div>

              {/* Grade Badge Evaluation Dropdown */}
              <div className="form-group-spms">
                <label htmlFor="drawerGrade">Evaluation Task Grade</label>
                {userRole === "Student" ? (
                  <div style={{ marginTop: "6px" }}>
                    {selectedTask.grade ? (
                      <span className={`badge-grade-indicator ${getGradeBadgeClass(selectedTask.grade)}`}>{selectedTask.grade}</span>
                    ) : (
                      <span style={{ fontSize: "13px", fontStyle: "italic", color: "var(--text-secondary)" }}>Not Evaluated</span>
                    )}
                  </div>
                ) : (
                  <select
                    id="drawerGrade"
                    className="form-control-spms"
                    value={selectedTask.grade || ""}
                    onChange={(e) => setSelectedTask({ ...selectedTask, grade: e.target.value })}
                  >
                    <option value="">-- No Grade --</option>
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="B+">B+</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                    <option value="E">E</option>
                  </select>
                )}
              </div>

              <div style={{ marginTop: "32px", display: "flex", gap: "12px" }}>
                <button type="submit" className="btn-spms btn-spms-primary" style={{ flex: 1 }} disabled={saving}>
                  {saving ? "Saving…" : "Save Remarks & Progress"}
                </button>
                <button
                  type="button"
                  className="btn-spms btn-spms-secondary"
                  onClick={() => { setShowDrawer(false); setSelectedTask(null); }}
                  style={{ flex: 0.5 }}
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Task Modal */}
      {showModal && (
        <div className="modal-backdrop-spms">
          <div className="modal-content-spms">
            <h2 className="modal-title">{isEdit ? "Edit Task Details" : "Create New Task"}</h2>
            {operationError && <div role="alert" className="auth-error-message">{operationError}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group-spms">
                <label htmlFor="taskTitle">Task Name</label>
                <input
                  id="taskTitle"
                  type="text"
                  className="form-control-spms"
                  placeholder="e.g. Design Database Schema"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group-spms">
                <label htmlFor="taskProject">Select Project</label>
                <select
                  id="taskProject"
                  className="form-control-spms"
                  value={formData.projectId}
                  onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                  required
                >
                  <option value="" disabled>-- Select Project --</option>
                  {projects.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      {proj.title}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group-spms">
                  <label htmlFor="taskPriority">Priority</label>
                  <select
                    id="taskPriority"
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
                  <label htmlFor="taskDueDate">Due Date</label>
                  <input
                    id="taskDueDate"
                    type="date"
                    className="form-control-spms"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group-spms">
                <label htmlFor="taskStatus">Status</label>
                <select
                  id="taskStatus"
                  className="form-control-spms"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div className="modal-actions-spms">
                <button type="button" className="btn-spms btn-spms-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-spms btn-spms-primary" disabled={saving}>
                  {saving ? "Saving…" : isEdit ? "Update Task" : "Add Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
