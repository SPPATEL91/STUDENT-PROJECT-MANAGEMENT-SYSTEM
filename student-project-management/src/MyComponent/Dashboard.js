import React, { useEffect, useState } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import Footer from "./Footer";
import ManageRoles from "./ManageRoles";
import ManageUsers from "./ManageUsers";
import ManageStudents from "./ManageStudents";
import RolePermissions from "./RolePermissions";
import ManageProjects from "./ManageProjects";
import ManageTasks from "./ManageTasks";
import ScoresRemarks from "./ScoresRemarks";
import ManageDoubts from "./ManageDoubts";
import ManagePriorities from "./ManagePriorities";
import {
  Award,
  CheckCircle2,
  Clock3,
  FolderKanban,
  GraduationCap,
  ListTodo,
  TrendingUp,
  Users,
} from "lucide-react";
import "./HSF.css";
import api from "../services/api";

const allowedViews = {
  Admin: ["dashboard", "roles", "users", "permissions", "projects", "tasks", "reports", "profile", "settings", "priorities"],
  Faculty: ["dashboard", "projects", "tasks", "students", "scores", "reports", "profile", "doubts", "priorities"],
  Student: ["dashboard", "projects", "tasks", "progress", "scores", "profile", "doubts"]
};

export default function Dashboard({ role = "Admin" }) {
  const [activeView, setActiveView] = useState("dashboard");
  const loggedInUser = JSON.parse(localStorage.getItem("spmsUser") || "null");
  const userName = loggedInUser?.name || "Smit Pipalava";

  const [roles, setRoles] = useState(["Admin", "Faculty", "Student"]);

  const [priorityLevels, setPriorityLevels] = useState(() => {
    const saved = localStorage.getItem("spmsPriorityLevels");
    return saved ? JSON.parse(saved) : [
      { id: "1", name: "Critical", color: "#dc2626" },
      { id: "2", name: "High", color: "#ea580c" },
      { id: "3", name: "Medium", color: "#ca8a04" },
      { id: "4", name: "Low", color: "#2563eb" }
    ];
  });

  useEffect(() => {
    localStorage.setItem("spmsPriorityLevels", JSON.stringify(priorityLevels));
  }, [priorityLevels]);

  const handleUpdatePriorityLevels = (newLevels, deletedLevelName) => {
    setPriorityLevels(newLevels);
    if (deletedLevelName) {
      const fallbackPriority = newLevels[0]?.name || "Medium";
      setTasks(prevTasks => prevTasks.map(t =>
        (t.priority || "Medium").toLowerCase() === deletedLevelName.toLowerCase() ? { ...t, priority: fallbackPriority } : t
      ));
      setProjects(prevProjects => prevProjects.map(p =>
        (p.priority || "Medium").toLowerCase() === deletedLevelName.toLowerCase() ? { ...p, priority: fallbackPriority } : p
      ));
    }
  };

  const [users, setUsers] = useState([
    { id: "1", name: "Smit Pipalava", email: "admin@spms.com", role: "Admin", avatar: "/smit.png" },
    { id: "2", name: "Prof.Madhuresh Fichadiya", email: "faculty@spms.com", role: "Faculty", avatar: "/madhuresh.png" },
    { id: "3", name: "Prof.Naimish Vadodariya", email: "naimish@spms.com", role: "Faculty", avatar: "/naimish.png" },
    { id: "4", name: "Prof.Sejal Gupta", email: "sejal@spms.com", role: "Faculty" },
    { id: "5", name: "Devis Lakkad", email: "student@spms.com", role: "Student" },
    { id: "6", name: "Sharad Detroja", email: "sharad@example.com", role: "Student" },
    { id: "7", name: "Miheer Patel", email: "miheer@example.com", role: "Student" },
    { id: "8", name: "Vandan Dhaduk", email: "vandan@example.com", role: "Student" },
    { id: "9", name: "Naimish Dangar", email: "naimish_student@example.com", role: "Student" },
  ]);

  const [students, setStudents] = useState([
    { id: "1", name: "Devis Lakkad", rollNo: "21BCE045", projectId: "1" },
    { id: "2", name: "Sharad Detroja", rollNo: "21BCE048", projectId: "2" },
    { id: "3", name: "Miheer Patel", rollNo: "21BCE050", projectId: "3" },
    { id: "4", name: "Vandan Dhaduk", rollNo: "21BCE055", projectId: "4" },
    { id: "5", name: "Naimish Dangar", rollNo: "21BCE060", projectId: "5" },
  ]);

  const [faculty] = useState([
    { id: "1", name: "Prof.Madhuresh Fichadiya", dept: "Computer Engineering", designation: "Professor" },
    { id: "2", name: "Prof.Naimish Vadodariya", dept: "Information Technology", designation: "Associate Professor" },
    { id: "3", name: "Prof.Sejal Gupta", dept: "Computer Engineering", designation: "Associate Professor" },
  ]);

  const [projects, setProjects] = useState([
    {
      id: "1",
      title: "Student Project Management System",
      description: "A system to coordinate student projects, tasks, and grading.",
      studentId: "1",
      facultyId: "1",
      status: "In Progress",
      score: "A",
      remark: "Strong module separation. Improve report filters.",
      priority: "High"
    },
    {
      id: "2",
      title: "Automated MCQ Generator",
      description: "AI-based platform to create quizzes from text documents.",
      studentId: "2",
      facultyId: "2",
      status: "Not Started",
      score: null,
      remark: "",
      priority: "Medium"
    },
    {
      id: "3",
      title: "E-Commerce Platform",
      description: "Build a full-stack e-commerce web application with payment integration.",
      studentId: "3",
      facultyId: "1",
      status: "In Progress",
      score: null,
      remark: "",
      priority: "High"
    },
    {
      id: "4",
      title: "Library Management System",
      description: "Develop a library management system with barcode scanning.",
      studentId: "4",
      facultyId: "2",
      status: "Completed",
      score: "B+",
      remark: "Clean UI, add search feature.",
      priority: "Medium"
    },
    {
      id: "5",
      title: "AI Chatbot",
      description: "Create an AI-powered chatbot for student support.",
      studentId: "5",
      facultyId: "3",
      status: "In Progress",
      score: null,
      remark: "",
      priority: "Critical"
    },
  ]);

  const [tasks, setTasks] = useState([
    { id: "1", title: "Database Schema Design", projectId: "1", dueDate: "2026-07-15", status: "Completed", studentRemark: "Schema submitted.", facultyRemark: "Good schema.", priority: "High", grade: "A+" },
    { id: "2", title: "Frontend Layout Setup", projectId: "1", dueDate: "2026-07-20", status: "Pending", studentRemark: "", facultyRemark: "", priority: "Medium", grade: null },
    { id: "3", title: "Algorithm Draft", projectId: "2", dueDate: "2026-08-01", status: "Pending", studentRemark: "", facultyRemark: "", priority: "Low", grade: null },
    { id: "4", title: "Integrate Stripe API", projectId: "3", dueDate: "2026-07-18", status: "In Progress", studentRemark: "Stripe API setup initiated.", facultyRemark: "Ensure webhook integration is secure.", priority: "High", grade: null },
    { id: "5", title: "Train NLP Model", projectId: "5", dueDate: "2026-07-19", status: "In Progress", studentRemark: "NLP model training started on CUDA.", facultyRemark: "Track loss curves closely.", priority: "Critical", grade: null },
    { id: "6", title: "Create Book Catalog Module", projectId: "4", dueDate: "2026-07-10", status: "Completed", studentRemark: "Deliverable uploaded.", facultyRemark: "Excellent data modeling.", priority: "Medium", grade: "A" },
  ]);

  const [permissions, setPermissions] = useState({
    Admin: { read: true, write: true, delete: true, approve: true, grade: true },
    Faculty: { read: true, write: true, delete: false, approve: true, grade: true },
    Student: { read: true, write: false, delete: false, approve: false, grade: false },
  });

  const [doubts, setDoubts] = useState([
    {
      id: "1",
      projectId: "1",
      studentId: "1",
      studentName: "Devis Lakkad",
      facultyId: "1",
      question: "How should I structure the RESTful API endpoints for the SPM_User model?",
      answer: "Use standard plural nouns: /api/users for collection, and /api/users/{id} for specific user operations.",
      status: "Resolved",
      createdAt: "2026-07-14"
    },
    {
      id: "2",
      projectId: "1",
      studentId: "1",
      studentName: "Devis Lakkad",
      facultyId: "1",
      question: "Do we need to implement token refresh endpoints in JWT Auth?",
      answer: "",
      status: "Unresolved",
      createdAt: "2026-07-15"
    },
    {
      id: "3",
      projectId: "3",
      studentId: "3",
      studentName: "Miheer Patel",
      facultyId: "1",
      question: "Stripe API fails with mock credentials, what should I do?",
      answer: "Check Stripe test keys and use the dev console.",
      status: "Resolved",
      createdAt: "2026-07-15"
    },
    {
      id: "4",
      projectId: "5",
      studentId: "5",
      studentName: "Naimish Dangar",
      facultyId: "3",
      question: "Which neural network architecture is recommended for the chatbot?",
      answer: "Start with an LSTM or fine-tune a pre-trained Transformer.",
      status: "Resolved",
      createdAt: "2026-07-15"
    },
    {
      id: "5",
      projectId: "2",
      studentId: "2",
      studentName: "Sharad Detroja",
      facultyId: "2",
      question: "How can I integrate the RFID reader with the board?",
      answer: "",
      status: "Unresolved",
      createdAt: "2026-07-15"
    }
  ]);

  const handleAskDoubt = (doubt) => setDoubts([...doubts, doubt]);
  const handleReplyDoubt = (doubtId, answer) => {
    setDoubts(doubts.map((d) => (d.id === doubtId ? { ...d, answer, status: "Resolved" } : d)));
  };

  useEffect(() => {
    setActiveView("dashboard");
  }, [role]);

  // View protection check
  useEffect(() => {
    const allowed = allowedViews[role] || allowedViews.Admin;
    if (!allowed.includes(activeView)) {
      setActiveView("dashboard");
    }
  }, [activeView, role]);

  const facultyId = loggedInUser?.userId ? String(loggedInUser.userId) : "1";
  const studentId = loggedInUser?.userId ? String(loggedInUser.userId) : "1";
  const assignedProjects = projects.filter((project) => project.facultyId === facultyId);
  const assignedProjectIds = assignedProjects.map((project) => project.id);
  const assignedStudents = students.filter((student) => assignedProjectIds.includes(student.projectId));
  const facultyTasks = tasks.filter((task) => assignedProjectIds.includes(task.projectId));
  const studentProject = projects.find((project) => project.studentId === studentId);
  const studentTasks = tasks.filter((task) => task.projectId === studentProject?.id);

  useEffect(() => {
    async function loadData() {
      try {
        const [usersRes, rolesRes, prioritiesRes] = await Promise.allSettled([
          api.users.getAll(),
          api.roles.getAll(),
          api.priorities.getAll()
        ]);
        if (usersRes.status === "fulfilled" && usersRes.value?.success && Array.isArray(usersRes.value.data)) {
          const apiUsers = usersRes.value.data.map((u) => ({
            id: String(u.userId),
            name: u.fullName,
            email: u.email,
            role: u.userRole?.role?.roleName || (u.roleId === 1 ? "Admin" : u.roleId === 2 ? "Faculty" : "Student"),
            contactNo: u.contactNo,
            isActive: u.isActive
          }));
          if (apiUsers.length > 0) setUsers(apiUsers);
        }
        if (rolesRes.status === "fulfilled" && rolesRes.value?.success && Array.isArray(rolesRes.value.data)) {
          const apiRoles = rolesRes.value.data.map((r) => r.roleName);
          if (apiRoles.length > 0) setRoles(apiRoles);
        }
        if (prioritiesRes.status === "fulfilled" && prioritiesRes.value?.success && Array.isArray(prioritiesRes.value.data)) {
          const apiPriorities = prioritiesRes.value.data.map((p) => ({
            id: String(p.taskPriorityId),
            name: p.taskPriorityName,
            color: p.taskPriorityName === "Critical" ? "#dc2626" : p.taskPriorityName === "High" ? "#ea580c" : p.taskPriorityName === "Medium" ? "#ca8a04" : "#2563eb"
          }));
          if (apiPriorities.length > 0) setPriorityLevels(apiPriorities);
        }
      } catch (err) {
        console.warn("Backend API sync:", err);
      }
    }
    loadData();
  }, []);

  const handleAddRole = async (roleName) => {
    setRoles([...roles, roleName]);
    try {
      await api.roles.create({ roleName });
    } catch (e) {
      console.warn("API role create:", e);
    }
  };

  const handleDeleteRole = async (roleName) => {
    setRoles(roles.filter((r) => r !== roleName));
    setUsers(users.map((u) => (u.role === roleName ? { ...u, role: "Student" } : u)));
  };

  const handleAddUser = async (user) => {
    setUsers([...users, user]);
    try {
      const roleId = user.role === "Admin" ? 1 : user.role === "Faculty" ? 2 : 3;
      const res = await api.users.create({
        fullName: user.name,
        email: user.email,
        password: "Password@123",
        roleId: roleId,
        contactNo: user.contactNo || "9876543210"
      });
      if (res?.data?.userId) {
        setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, id: String(res.data.userId) } : u)));
      }
    } catch (e) {
      console.warn("API user create:", e);
    }
  };

  const handleEditUser = (updatedUser) => setUsers(users.map((u) => (u.id === updatedUser.id ? updatedUser : u)));

  const handleDeleteUser = async (userId) => {
    setUsers(users.filter((u) => u.id !== userId));
    try {
      await api.users.delete(userId);
    } catch (e) {
      console.warn("API user delete:", e);
    }
  };

  const handleAddStudent = (student) => {
    setStudents([...students, student]);
    if (student.projectId) {
      setProjects(projects.map((p) => (p.id === student.projectId ? { ...p, studentId: student.id } : p)));
    }
  };

  const handleEditStudent = (updatedStudent) => {
    setStudents(students.map((s) => (s.id === updatedStudent.id ? updatedStudent : s)));
    setProjects(
      projects.map((p) => {
        if (p.studentId === updatedStudent.id && updatedStudent.projectId !== p.id) return { ...p, studentId: "" };
        if (updatedStudent.projectId === p.id) return { ...p, studentId: updatedStudent.id };
        return p;
      })
    );
  };

  const handleDeleteStudent = (studentIdToDelete) => {
    setStudents(students.filter((s) => s.id !== studentIdToDelete));
    setProjects(projects.map((p) => (p.studentId === studentIdToDelete ? { ...p, studentId: "" } : p)));
  };

  const handleAddProject = (proj) => setProjects([...projects, proj]);
  const handleEditProject = (updatedProj) => setProjects(projects.map((p) => (p.id === updatedProj.id ? updatedProj : p)));
  const handleDeleteProject = (projId) => {
    setProjects(projects.filter((p) => p.id !== projId));
    setTasks(tasks.filter((t) => t.projectId !== projId));
  };

  const handleAddTask = (task) => setTasks([...tasks, task]);
  const handleEditTask = (updatedTask) => setTasks(tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
  const handleDeleteTask = (taskId) => setTasks(tasks.filter((t) => t.id !== taskId));
  const handleToggleTaskStatus = async (taskId) => {
    const task = tasks.find((t) => t.id === taskId);
    const newStatus = task?.status === "Completed" ? "Pending" : "Completed";
    setTasks(tasks.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)));
    try {
      const statusId = newStatus === "Completed" ? 3 : 1;
      await api.tasks.updateStatus(taskId, statusId);
    } catch (e) {
      console.warn("API task status update:", e);
    }
  };

  const handleUpdateGrade = (projId, score, remark) => {
    setProjects(projects.map((p) => (p.id === projId ? { ...p, score, remark, status: "Completed" } : p)));
  };

  const completedTasks = tasks.filter((task) => task.status === "Completed").length;
  const pendingTasks = tasks.length - completedTasks;
  const activeProjects = projects.filter((project) => project.status !== "Completed").length;
  const completedProjects = projects.filter((project) => project.status === "Completed").length;
  const studentCompletedTasks = studentTasks.filter((task) => task.status === "Completed").length;
  const studentProgress = studentTasks.length ? Math.round((studentCompletedTasks / studentTasks.length) * 100) : 0;

  function StatCard({ icon: Icon, label, value, progress }) {
    return (
      <div className="stat-card">
        <div className="stat-top">
          <span className="stat-label">{label}</span>
          <span className="stat-icon"><Icon size={20} /></span>
        </div>
        <div className="stat-value">{value}</div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>
    );
  }

  function ProfileView() {
    return (
      <div className="crud-container">
        <div className="profile-card" style={{ display: "flex", gap: "24px", alignItems: "center" }}>
          {loggedInUser?.avatar ? (
            <img src={loggedInUser.avatar} alt={userName} className="profile-avatar" style={{ objectFit: "cover", width: "64px", height: "64px", borderRadius: "50%" }} />
          ) : (
            <div className="profile-avatar">{userName.split(" ").map((p) => p[0]).join("").slice(0, 2)}</div>
          )}
          <div style={{ flex: 1 }}>
            <h1 className="page-title">{userName}</h1>
            <p className="muted-text" style={{ fontSize: "14px", marginTop: "4px" }}>
              {role} account for Student Project Management System
            </p>
            <div className="profile-grid">
              <span><strong>Email:</strong> {loggedInUser?.email || "admin@spms.com"}</span>
              <span><strong>Role:</strong> {role}</span>
              <span><strong>Status:</strong> Active</span>
            </div>
          </div>
        </div>

        {role === "Student" && studentProject && (
          <div style={{ marginTop: "32px", paddingTop: "24px", borderTop: "1px solid var(--border)" }}>
            <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "16px", color: "var(--primary-dark)" }}>My Assigned Project</h3>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--page-bg)", padding: "20px", borderRadius: "16px", border: "1px solid var(--border)" }}>
              <div>
                <strong style={{ display: "block", fontSize: "15px", color: "var(--text-primary)" }}>{studentProject.title}</strong>
                <span style={{ fontSize: "13px", color: "var(--text-secondary)", marginTop: "4px", display: "inline-block" }}>Status: {studentProject.status}</span>
              </div>
              {studentProject.score ? (
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)" }}>Evaluation Grade:</span>
                  <span className={`badge-grade badge-grade-${studentProject.score.toLowerCase().replace("+", "plus")}`}>{studentProject.score}</span>
                </div>
              ) : (
                <span style={{ fontSize: "13px", fontStyle: "italic", color: "var(--text-secondary)" }}>Not Graded Yet</span>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  function ReportsView() {
    const [dateFilter, setDateFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    // Filter projects based on status and date
    const filteredProjects = projects.filter(p => {
      const matchStatus = statusFilter === "all" || p.status === statusFilter;
      const matchDate = dateFilter === "all" || (dateFilter === "2026" && p.id === "1") || (dateFilter === "2025" && p.id === "2");
      return matchStatus && matchDate;
    });

    const totalCount = filteredProjects.length;
    const nsCount = filteredProjects.filter(p => p.status === "Not Started").length;
    const ipCount = filteredProjects.filter(p => p.status === "In Progress").length;

    const nsPct = totalCount ? Math.round((nsCount / totalCount) * 100) : 0;
    const ipPct = totalCount ? Math.round((ipCount / totalCount) * 100) : 0;
    const compPct = totalCount ? 100 - nsPct - ipPct : 0;

    const donutStyle = {
      background: `conic-gradient(var(--warning) 0% ${nsPct}%, var(--primary-secondary) ${nsPct}% ${nsPct + ipPct}%, var(--success) ${nsPct + ipPct}% 100%)`
    };

    const barChartData = filteredProjects.map(p => {
      const projTasks = tasks.filter(t => t.projectId === p.id);
      const doneTasks = projTasks.filter(t => t.status === "Completed").length;
      const pct = projTasks.length ? Math.round((doneTasks / projTasks.length) * 100) : 0;
      return { title: p.title, pct };
    });

    const points = "0,150 80,110 160,130 240,70 320,80 400,30 480,10";
    const areaPoints = "0,180 0,150 80,110 160,130 240,70 320,80 400,30 480,10 480,180";

    const handleExport = () => {
      alert("Generating and exporting CSV report files for SPMS...");
    };

    return (
      <div className="crud-container reports-layout">
        <div className="page-header">
          <div>
            <h1 className="page-title">Analytics & Reports</h1>
            <p className="muted-text">Academic project status distributions, task completions, and evaluations.</p>
          </div>
          <button className="btn-spms btn-spms-primary" onClick={handleExport}>
            Export Report
          </button>
        </div>

        <div className="action-bar">
          <div className="action-bar-left">
            <select className="filter-select" value={dateFilter} onChange={e => setDateFilter(e.target.value)}>
              <option value="all">All Semesters</option>
              <option value="2026">2026 Sem 1</option>
              <option value="2025">2025 Sem 2</option>
            </select>
            <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div style={{ color: "var(--text-secondary)", fontSize: "14px", fontWeight: "600" }}>
            Analyzing {totalCount} Projects
          </div>
        </div>

        <div className="charts-row">
          <div className="chart-card">
            <h4 className="chart-card-title">Project Status Breakup</h4>
            <div className="pie-chart-wrap" style={donutStyle}></div>
            <div className="chart-legend">
              <div className="legend-item">
                <span className="legend-color" style={{ backgroundColor: "var(--warning)" }}></span>
                <span>Not Started ({nsPct}%)</span>
              </div>
              <div className="legend-item">
                <span className="legend-color" style={{ backgroundColor: "var(--primary-secondary)" }}></span>
                <span>In Progress ({ipPct}%)</span>
              </div>
              <div className="legend-item">
                <span className="legend-color" style={{ backgroundColor: "var(--success)" }}></span>
                <span>Completed ({compPct}%)</span>
              </div>
            </div>
          </div>

          <div className="chart-card">
            <h4 className="chart-card-title">Task Completion Rate</h4>
            <div className="bar-chart-container">
              {barChartData.length > 0 ? (
                barChartData.map((data, idx) => (
                  <div className="bar-wrapper" key={idx}>
                    <div className="bar-column" style={{ height: `${data.pct}%` }}>
                      <span className="bar-value">{data.pct}%</span>
                    </div>
                    <span className="bar-label" title={data.title}>{data.title.substring(0, 10)}..</span>
                  </div>
                ))
              ) : (
                <div style={{ margin: "auto", color: "var(--text-secondary)", fontSize: "13px" }}>No projects match filters</div>
              )}
            </div>
          </div>

          <div className="chart-card">
            <h4 className="chart-card-title">Task Submission Trend (Weekly)</h4>
            <svg className="area-chart-svg" viewBox="0 0 480 180" preserveAspectRatio="none">
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary-secondary)" stopOpacity="0.3"/>
                  <stop offset="100%" stopColor="var(--primary-secondary)" stopOpacity="0.0"/>
                </linearGradient>
              </defs>
              <line x1="0" y1="30" x2="480" y2="30" stroke="var(--border)" strokeWidth="1" strokeDasharray="4"/>
              <line x1="0" y1="80" x2="480" y2="80" stroke="var(--border)" strokeWidth="1" strokeDasharray="4"/>
              <line x1="0" y1="130" x2="480" y2="130" stroke="var(--border)" strokeWidth="1" strokeDasharray="4"/>
              <polygon points={areaPoints} fill="url(#areaGrad)" />
              <polyline points={points} fill="none" stroke="var(--primary-secondary)" strokeWidth="3" />
              <circle cx="0" cy="150" r="5" fill="var(--primary-dark)" />
              <circle cx="80" cy="110" r="5" fill="var(--primary-dark)" />
              <circle cx="160" cy="130" r="5" fill="var(--primary-dark)" />
              <circle cx="240" cy="70" r="5" fill="var(--primary-dark)" />
              <circle cx="320" cy="80" r="5" fill="var(--primary-dark)" />
              <circle cx="400" cy="30" r="5" fill="var(--primary-dark)" />
              <circle cx="480" cy="10" r="5" fill="var(--primary-dark)" />
            </svg>
            <div style={{ display: "flex", justifyContent: "space-between", width: "100%", marginTop: "12px", fontSize: "11px", color: "var(--text-secondary)" }}>
              <span>W1</span>
              <span>W2</span>
              <span>W3</span>
              <span>W4</span>
              <span>W5</span>
              <span>W6</span>
              <span>W7</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function SettingsView() {
    return (
      <div className="crud-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Settings</h1>
            <p className="muted-text">System preferences for the admin workspace.</p>
          </div>
        </div>
        <div className="settings-grid">
          <label><input type="checkbox" defaultChecked /> Enable project notifications</label>
          <label><input type="checkbox" defaultChecked /> Allow faculty evaluations</label>
          <label><input type="checkbox" /> Maintenance mode</label>
        </div>
      </div>
    );
  }

  function ProjectTable({ title, list }) {
    return (
      <div className="crud-container" style={{ marginTop: "24px" }}>
        <div className="page-header">
          <div>
            <h1 className="page-title">{title}</h1>
            <p className="muted-text">View project ownership, status, score, and remarks.</p>
          </div>
        </div>
        <div className="table-responsive">
          <table className="table-spms">
            <thead>
              <tr>
                <th>Project</th>
                <th>Status</th>
                <th>Evaluation Grade</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {list.map((project) => (
                <tr key={project.id}>
                  <td>
                    <strong style={{ fontSize: "14px", color: "var(--text-primary)" }}>{project.title}</strong>
                    <p className="muted-text table-note">{project.description}</p>
                  </td>
                  <td>
                    <span className={`badge-spms badge-spms-${project.status.toLowerCase().replace(" ", "-")}`}>
                      {project.status}
                    </span>
                  </td>
                  <td>
                    {project.score ? (
                      <span className={`badge-grade badge-grade-${project.score.toLowerCase().replace("+", "plus")}`}>
                        {project.score}
                      </span>
                    ) : (
                      <span style={{ color: "#64748b", fontStyle: "italic", fontSize: "13px" }}>Not Graded</span>
                    )}
                  </td>
                  <td>
                    <span style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
                      {project.remark || "No remarks yet"}
                    </span>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center", color: "#64748b", padding: "24px" }}>
                    No assigned projects.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }



  function ProgressView() {
    return (
      <div className="crud-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Progress</h1>
            <p className="muted-text">Your project completion percentage and task progress.</p>
          </div>
        </div>
        <div className="progress-large">
          <span>{studentProgress}%</span>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${studentProgress}%` }} /></div>
        </div>
      </div>
    );
  }

  function AdminHome() {
    const projectProgress = projects.length ? Math.round((completedProjects / projects.length) * 100) : 0;
    return (
      <>
        <section className="dashboard-hero">
          <div>
            <div className="dashboard-eyebrow">Admin Dashboard</div>
            <h1 className="dashboard-heading">Welcome, Smit Pipalava</h1>
            <p className="dashboard-copy">Full control for users, roles, projects, tasks, reports, and system settings.</p>
          </div>
          <button className="btn-spms btn-spms-primary" onClick={() => setActiveView("projects")}>
            <FolderKanban size={17} /> Manage Projects
          </button>
        </section>
        <section className="dashboard-grid">
          <StatCard icon={GraduationCap} label="Total Students" value={students.length} progress={100} />
          <StatCard icon={Users} label="Total Faculty" value={faculty.length} progress={100} />
          <StatCard icon={FolderKanban} label="Total Projects" value={projects.length} progress={100} />
          <StatCard icon={TrendingUp} label="Active Projects" value={activeProjects} progress={70} />
          <StatCard icon={CheckCircle2} label="Completed Projects" value={completedProjects} progress={projectProgress} />
          <StatCard icon={ListTodo} label="Pending Tasks" value={pendingTasks} progress={65} />
        </section>
        <ProjectTable title="Recent Activities" list={projects} />
      </>
    );
  }

  function FacultyHome() {
    return (
      <>
        <section className="dashboard-hero faculty-hero" style={{ background: "#ffffff", padding: "28px" }}>
          <div>
            <div className="dashboard-eyebrow">Faculty Dashboard</div>
            <h1 className="dashboard-heading">Supervision Workspace</h1>
            <p className="dashboard-copy">Manage assigned projects, students, task progress, evaluations, remarks, and faculty reports.</p>
          </div>
        </section>
        <section className="dashboard-grid" style={{ marginTop: "24px" }}>
          <StatCard icon={FolderKanban} label="Assigned Projects" value={assignedProjects.length} progress={80} />
          <StatCard icon={GraduationCap} label="Students Under Supervision" value={assignedStudents.length} progress={100} />
          <StatCard icon={Award} label="Pending Evaluations" value={assignedProjects.filter((p) => !p.score).length} progress={45} />
          <StatCard icon={Clock3} label="Upcoming Deadlines" value={facultyTasks.filter((t) => t.status !== "Completed").length} progress={60} />
        </section>
        <ProjectTable title="Recent Student Activity" list={assignedProjects} />
      </>
    );
  }

  function StudentHome() {
    return (
      <>
        <section className="dashboard-hero student-hero" style={{ background: "#ffffff", padding: "28px" }}>
          <div>
            <div className="dashboard-eyebrow">Student Dashboard</div>
            <h1 className="dashboard-heading">My Project Workspace</h1>
            <p className="dashboard-copy">View your assigned project, update task progress, add remarks, and check scores.</p>
          </div>
        </section>
        <section className="dashboard-grid" style={{ marginTop: "24px" }}>
          <StatCard icon={FolderKanban} label="Assigned Project" value={studentProject ? 1 : 0} progress={studentProject ? 100 : 0} />
          <StatCard icon={Clock3} label="Pending Tasks" value={studentTasks.filter((t) => t.status !== "Completed").length} progress={60} />
          <StatCard icon={CheckCircle2} label="Completed Tasks" value={studentCompletedTasks} progress={studentProgress} />
          <StatCard icon={TrendingUp} label="Progress Percentage" value={`${studentProgress}%`} progress={studentProgress} />
        </section>
        <ProjectTable title="Faculty Remarks" list={studentProject ? [studentProject] : []} />
      </>
    );
  }

  const renderAdminContent = () => {
    if (activeView === "roles") return <ManageRoles roles={roles} onAddRole={handleAddRole} onDeleteRole={handleDeleteRole} />;
    if (activeView === "users") return <ManageUsers users={users} roles={roles} onAddUser={handleAddUser} onEditUser={handleEditUser} onDeleteUser={handleDeleteUser} />;
    if (activeView === "permissions") return <RolePermissions roles={roles} initialPermissions={permissions} onSavePermissions={setPermissions} />;
    if (activeView === "projects") return <ManageProjects projects={projects} students={students} faculty={faculty} tasks={tasks} onAddProject={handleAddProject} onEditProject={handleEditProject} onDeleteProject={handleDeleteProject} priorityLevels={priorityLevels} />;
    if (activeView === "tasks") return <ManageTasks tasks={tasks} projects={projects} onAddTask={handleAddTask} onEditTask={handleEditTask} onDeleteTask={handleDeleteTask} onToggleTaskStatus={handleToggleTaskStatus} userRole="Admin" priorityLevels={priorityLevels} onViewChange={setActiveView} />;
    if (activeView === "reports") return <ReportsView />;
    if (activeView === "profile") return <ProfileView />;
    if (activeView === "settings") return <SettingsView />;
    if (activeView === "priorities") return <ManagePriorities priorityLevels={priorityLevels} onUpdatePriorityLevels={handleUpdatePriorityLevels} userRole="Admin" />;
    return <AdminHome />;
  };

  const renderFacultyContent = () => {
    if (activeView === "projects") return <ProjectTable title="Assigned Projects" list={assignedProjects} />;
    if (activeView === "students") return <ManageStudents students={assignedStudents} projects={assignedProjects} onAddStudent={handleAddStudent} onEditStudent={handleEditStudent} onDeleteStudent={handleDeleteStudent} />;
    if (activeView === "tasks") return <ManageTasks tasks={facultyTasks} projects={assignedProjects} onAddTask={handleAddTask} onEditTask={handleEditTask} onDeleteTask={handleDeleteTask} onToggleTaskStatus={handleToggleTaskStatus} userRole="Faculty" priorityLevels={priorityLevels} onViewChange={setActiveView} />;
    if (activeView === "scores") return <ScoresRemarks projects={assignedProjects} students={students} faculty={faculty} onUpdateGrade={handleUpdateGrade} />;
    if (activeView === "reports") return <ReportsView />;
    if (activeView === "profile") return <ProfileView />;
    if (activeView === "doubts") return <ManageDoubts doubts={doubts} projects={projects} students={students} faculty={faculty} onAskDoubt={handleAskDoubt} onReplyDoubt={handleReplyDoubt} userRole="Faculty" />;
    if (activeView === "priorities") return <ManagePriorities priorityLevels={priorityLevels} onUpdatePriorityLevels={handleUpdatePriorityLevels} userRole="Faculty" />;
    return <FacultyHome />;
  };

  const renderStudentContent = () => {
    if (activeView === "projects") return <ProjectTable title="My Project" list={studentProject ? [studentProject] : []} />;
    if (activeView === "tasks") return (
      <ManageTasks
        tasks={studentTasks}
        projects={studentProject ? [studentProject] : []}
        onAddTask={handleAddTask}
        onEditTask={handleEditTask}
        onDeleteTask={handleDeleteTask}
        onToggleTaskStatus={handleToggleTaskStatus}
        userRole="Student"
        priorityLevels={priorityLevels}
      />
    );
    if (activeView === "progress") return <ProgressView />;
    if (activeView === "scores") return <ProjectTable title="Scores & Remarks" list={studentProject ? [studentProject] : []} />;
    if (activeView === "profile") return <ProfileView />;
    if (activeView === "doubts") return <ManageDoubts doubts={doubts} projects={projects} students={students} faculty={faculty} onAskDoubt={handleAskDoubt} onReplyDoubt={handleReplyDoubt} userRole="Student" />;
    return <StudentHome />;
  };

  const renderMainContent = () => {
    if (role === "Faculty") return renderFacultyContent();
    if (role === "Student") return renderStudentContent();
    return renderAdminContent();
  };

  return (
    <div className="app-shell">
      <Header activeView={activeView} role={role} userName={userName} onViewChange={setActiveView} avatar={loggedInUser?.avatar} />
      <div className="app-body">
        <Sidebar activeView={activeView} onViewChange={setActiveView} role={role} userName={userName} avatar={loggedInUser?.avatar} />
        <div className="app-content">
          <main className="main-content">{renderMainContent()}</main>
          <Footer />
        </div>
      </div>
    </div>
  );
}
