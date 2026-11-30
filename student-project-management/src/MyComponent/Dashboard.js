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
import { getAuthToken, getAuthUser } from "../services/authSession";

const allowedViews = {
  Admin: ["dashboard", "roles", "users", "permissions", "projects", "tasks", "reports", "profile", "settings", "priorities"],
  Faculty: ["dashboard", "projects", "tasks", "students", "scores", "reports", "profile", "doubts", "priorities"],
  Student: ["dashboard", "projects", "tasks", "progress", "scores", "profile", "doubts"]
};

const defaultPermissions = {
  Admin: { read: true, write: true, delete: true, approve: true, grade: true },
  Faculty: { read: true, write: true, delete: false, approve: true, grade: true },
  Student: { read: true, write: false, delete: false, approve: false, grade: false },
};

function readBooleanPreference(key, defaultValue) {
  const storedValue = localStorage.getItem(key);
  return storedValue === null ? defaultValue : storedValue === "true";
}

export default function Dashboard({ role = "Admin" }) {
  const [activeView, setActiveView] = useState("dashboard");
  const loggedInUser = getAuthUser();
  const userName = loggedInUser?.name || loggedInUser?.fullName || "Account";
  const [profileUser, setProfileUser] = useState(loggedInUser);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => readBooleanPreference("spmsProjectNotifications", true));
  const [maintenanceNoticeEnabled, setMaintenanceNoticeEnabled] = useState(() => readBooleanPreference("spmsMaintenanceNotice", false));

  useEffect(() => {
    if (!mobileNavOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMobileNavOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileNavOpen]);

  useEffect(() => {
    if (activeView !== "profile" || !getAuthToken()) return;
    let cancelled = false;
    api.auth.me().then((response) => {
      if (!cancelled && response?.success && response.data) {
        const data = response.data;
        setProfileUser({
          ...loggedInUser,
          userId: data.userId ?? data.userID ?? loggedInUser?.userId,
          name: data.fullName ?? data.name ?? loggedInUser?.name,
          email: data.email ?? loggedInUser?.email,
          role: data.role ?? loggedInUser?.role,
          mobileNumber: data.mobileNumber ?? data.contactNo ?? loggedInUser?.mobileNumber,
          avatar: data.profilePicturePath ?? loggedInUser?.avatar,
          isActive: data.isActive ?? true,
        });
      }
    }).catch((error) => console.warn("Profile API sync:", error));
    return () => { cancelled = true; };
  }, [activeView]);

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
  const [taskStatuses, setTaskStatuses] = useState([]);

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

  const [users, setUsers] = useState([]);
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [permissions, setPermissions] = useState(() => {
    try {
      const savedPermissions = JSON.parse(localStorage.getItem("spmsRolePermissions") || "null");
      return Object.fromEntries(Object.entries(defaultPermissions).map(([savedRole, defaults]) => [
        savedRole,
        { ...defaults, ...(savedPermissions?.[savedRole] || {}) },
      ]));
    } catch {
      return defaultPermissions;
    }
  });

  useEffect(() => {
    localStorage.setItem("spmsProjectNotifications", String(notificationsEnabled));
  }, [notificationsEnabled]);

  useEffect(() => {
    localStorage.setItem("spmsMaintenanceNotice", String(maintenanceNoticeEnabled));
  }, [maintenanceNoticeEnabled]);

  useEffect(() => {
    localStorage.setItem("spmsRolePermissions", JSON.stringify(permissions));
  }, [permissions]);

  const [doubts, setDoubts] = useState([]);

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
    const facultyEvaluationBlocked = role === "Faculty" && activeView === "scores" && !permissions.Faculty.grade;
    if (!allowed.includes(activeView) || facultyEvaluationBlocked) {
      setActiveView("dashboard");
    }
  }, [activeView, role, permissions]);

  const currentUserId = String(loggedInUser?.userId ?? loggedInUser?.userID ?? "");
  const facultyId = role === "Faculty" ? currentUserId : "";
  const studentId = role === "Student" ? currentUserId : "";
  const assignedProjects = projects.filter((project) => project.facultyId === facultyId);
  const assignedProjectIds = assignedProjects.map((project) => project.id);
  const assignedStudents = students.filter((student) => assignedProjectIds.includes(student.projectId));
  const facultyTasks = tasks.filter((task) => assignedProjectIds.includes(task.projectId));
  const studentProject = projects.find((project) => project.studentId === studentId);
  const studentTasks = tasks.filter((task) => task.projectId === studentProject?.id);

  useEffect(() => {
    async function loadData() {
      try {
        const canLoadDirectory = role !== "Student";
        const [usersRes, rolesRes, prioritiesRes, allocationsRes, tasksRes, studentsRes, facultyRes, statusesRes] = await Promise.allSettled([
          canLoadDirectory ? api.users.getAll() : Promise.resolve(null),
          canLoadDirectory ? api.roles.getAll() : Promise.resolve(null),
          api.priorities.getAll(),
          api.projects.getAllAllocations(),
          api.tasks.getAll(),
          canLoadDirectory ? api.users.getStudents() : Promise.resolve(null),
          canLoadDirectory ? api.users.getFaculty() : Promise.resolve(null),
          api.statuses.getAll(),
        ]);
        if (usersRes.status === "fulfilled" && usersRes.value?.success && Array.isArray(usersRes.value.data)) {
          const apiUsers = usersRes.value.data.map((u) => ({
            id: String(u.userId ?? u.userID),
            name: u.fullName,
            email: u.email,
            role: u.roleName || "Student",
            contactNo: u.mobileNumber,
            roleId: u.roleId ?? u.roleID,
            userTypeId: u.userTypeId ?? u.userTypeID,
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
        if (statusesRes.status === "fulfilled" && statusesRes.value?.success && Array.isArray(statusesRes.value.data)) {
          setTaskStatuses(statusesRes.value.data.map((status) => ({
            id: Number(status.taskStatusId ?? status.taskStatusID),
            name: status.taskStatusName,
          })));
        }
        if (studentsRes.status === "fulfilled" && studentsRes.value?.success && Array.isArray(studentsRes.value.data)) {
          const allocationRows = allocationsRes.status === "fulfilled" && allocationsRes.value?.success && Array.isArray(allocationsRes.value.data)
            ? allocationsRes.value.data : [];
          setStudents(studentsRes.value.data.map((user) => ({
            id: String(user.userId ?? user.userID),
            name: user.fullName,
            email: user.email,
            rollNo: user.userTypeName || "",
            projectId: String(allocationRows.find((allocation) => String(allocation.studentId ?? allocation.studentID) === String(user.userId ?? user.userID))?.projectAllocationId ?? allocationRows.find((allocation) => String(allocation.studentId ?? allocation.studentID) === String(user.userId ?? user.userID))?.projectAllocationID ?? ""),
          })));
        }
        if (facultyRes.status === "fulfilled" && facultyRes.value?.success && Array.isArray(facultyRes.value.data)) {
          setFaculty(facultyRes.value.data.map((user) => ({
            id: String(user.userId ?? user.userID),
            name: user.fullName,
            email: user.email,
            dept: user.userTypeName || "",
            designation: user.roleName || "Faculty",
          })));
        }
        if (allocationsRes.status === "fulfilled" && allocationsRes.value?.success && Array.isArray(allocationsRes.value.data)) {
          setProjects(allocationsRes.value.data.map((allocation) => ({
            id: String(allocation.projectAllocationId ?? allocation.projectAllocationID),
            projectId: String(allocation.projectId ?? allocation.projectID),
            title: allocation.projectTitle || "Untitled project",
            description: "",
            studentId: String(allocation.studentId ?? allocation.studentID),
            studentName: allocation.studentName || "",
            facultyId: String(allocation.facultyId ?? allocation.facultyID),
            facultyName: allocation.facultyName || "",
            status: Number(allocation.progressPercentage) >= 100 ? "Completed" : Number(allocation.progressPercentage) > 0 ? "In Progress" : "Not Started",
            progress: Number(allocation.progressPercentage) || 0,
            score: allocation.overAllGrade || allocation.overallGrade || "",
            remark: "",
            priority: "Medium",
            startDate: allocation.projectStartDate,
            endDate: allocation.projectEndDate,
          })));
        }
        if (tasksRes.status === "fulfilled" && tasksRes.value?.success && Array.isArray(tasksRes.value.data)) {
          setTasks(tasksRes.value.data.map((task) => ({
            id: String(task.taskId ?? task.taskID),
            title: task.taskTitle,
            projectId: String(task.projectAllocationId ?? task.projectAllocationID),
            dueDate: task.taskDueDate ? String(task.taskDueDate).slice(0, 10) : "",
            status: task.taskStatusName || "Not Started",
            statusId: task.taskStatusId ?? task.taskStatusID,
            studentRemark: task.studentRemarks || "",
            facultyRemark: task.facultyRemarks || "",
            priority: task.taskPriorityName || "Medium",
            priorityId: task.taskPriorityId ?? task.taskPriorityID,
            progress: Number(task.progressPercentage) || 0,
            grade: task.earnedScore ?? "",
            assignedScore: Number(task.assignedScore) || 100,
            taskAssignedDate: task.taskAssignedDate || null,
            taskStartDate: task.taskStartDate || null,
            taskCompletedDate: task.taskCompletedDate || null,
            nextFollowUpDate: task.nextFollowUpDate || null,
            description: task.taskDescription || "",
          })));
        }
      } catch (err) {
        console.warn("Backend API sync:", err);
      }
    }
    loadData();
  }, []);

  const handleAddRole = async (roleName) => {
    const response = await api.roles.create({ roleName });
    const savedName = response?.data?.roleName || roleName;
    setRoles((current) => current.includes(savedName) ? current : [...current, savedName]);
  };

  const handleDeleteRole = async (roleName) => {
    const response = await api.roles.getAll();
    const roleRecord = response?.data?.find((item) => item.roleName === roleName);
    if (!roleRecord) throw new Error("This role is no longer available.");
    await api.roles.delete(roleRecord.roleId ?? roleRecord.roleID);
    setRoles((current) => current.filter((item) => item !== roleName));
  };

  const handleAddUser = async (user) => {
    const [rolesResponse, typesResponse] = await Promise.all([api.roles.getAll(), api.userTypes.getAll()]);
    const roleRecord = rolesResponse?.data?.find((item) => item.roleName === user.role);
    const typeRows = typesResponse?.data || [];
    const typeKeyword = user.role.toLowerCase().includes("student") ? "undergraduate"
      : user.role.toLowerCase().includes("faculty") || user.role.toLowerCase().includes("guide") ? "professor" : "technical";
    const userType = typeRows.find((item) => item.userTypeName?.toLowerCase().includes(typeKeyword)) || typeRows[0];
    if (!roleRecord || !userType) throw new Error("Choose an available role and user type before creating the account.");
    const response = await api.users.create({
      fullName: user.name,
      email: user.email,
      password: user.password,
      mobileNumber: user.contactNo,
      isActive: user.status === "Active",
      roleId: roleRecord.roleId ?? roleRecord.roleID,
      userTypeId: userType.userTypeId ?? userType.userTypeID,
    });
    const created = response?.data;
    if (!created) throw new Error("The server did not return the created user.");
    setUsers((current) => [...current, {
      id: String(created.userId ?? created.userID),
      name: created.fullName,
      email: created.email,
      role: created.roleName || user.role,
      contactNo: created.mobileNumber,
      roleId: created.roleId ?? created.roleID,
      userTypeId: created.userTypeId ?? created.userTypeID,
      isActive: created.isActive,
    }]);
  };

  const handleEditUser = async (updatedUser) => {
    const existing = users.find((user) => user.id === updatedUser.id);
    if (!existing) throw new Error("This user is no longer available.");
    const rolesResponse = await api.roles.getAll();
    const roleRecord = rolesResponse?.data?.find((item) => item.roleName === updatedUser.role);
    if (!roleRecord) throw new Error("Choose an available role before saving.");
    const response = await api.users.update(updatedUser.id, {
      fullName: updatedUser.name,
      email: updatedUser.email,
      password: updatedUser.password || null,
      mobileNumber: updatedUser.contactNo || existing.contactNo,
      profilePicturePath: existing.avatar || null,
      isActive: updatedUser.status === "Active",
      roleId: roleRecord.roleId ?? roleRecord.roleID,
      userTypeId: existing.userTypeId,
    });
    if (!response?.success) throw new Error(response?.message || "Could not update the user.");
    setUsers((current) => current.map((user) => user.id === updatedUser.id ? {
      ...user, ...updatedUser,
      roleId: roleRecord.roleId ?? roleRecord.roleID,
      isActive: updatedUser.status === "Active",
    } : user));
  };

  const handleDeleteUser = async (userId) => {
    await api.users.delete(userId);
    setUsers((current) => current.filter((user) => user.id !== userId));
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

  const getTaskStatusId = (name, fallback = 1) => {
    const match = taskStatuses.find((status) => status.name?.toLowerCase() === String(name || "").toLowerCase());
    return match?.id || fallback;
  };
  const getPriorityId = (name, fallback = 1) => {
    const match = priorityLevels.find((priority) => priority.name?.toLowerCase() === String(name || "").toLowerCase());
    return Number(match?.id) || fallback;
  };
  const toAllocationPayload = (project, projectId = project.projectId) => ({
    projectID: Number(projectId),
    studentID: Number(project.studentId),
    facultyID: Number(project.facultyId),
    assignedDate: project.assignedDate || new Date().toISOString(),
    projectStartDate: project.startDate || new Date().toISOString(),
    projectEndDate: project.endDate || new Date().toISOString(),
    totalTasksGiven: Number(project.totalTasksGiven) || 0,
    totalCompletedTasks: Number(project.totalCompletedTasks) || 0,
    progressPercentage: project.status === "Completed" ? 100 : project.status === "In Progress" ? Math.max(1, Number(project.progress) || 1) : Number(project.progress) || 0,
    overAllGrade: project.score || null,
  });

  const handleAddProject = async (project) => {
    const masterResponse = await api.projects.createMaster({ projectTitle: project.title, description: project.description });
    const masterId = masterResponse?.data?.projectId ?? masterResponse?.data?.projectID;
    if (!masterId) throw new Error("The project record was not returned by the server.");
    try {
      const allocationResponse = await api.projects.createAllocation(toAllocationPayload(project, masterId));
      const data = allocationResponse?.data || {};
      setProjects((current) => [...current, {
        ...project,
        id: String(data.projectAllocationId ?? data.projectAllocationID),
        projectId: String(masterId),
        studentId: String(project.studentId),
        facultyId: String(project.facultyId),
        progress: Number(data.progressPercentage) || 0,
      }]);
    } catch (error) {
      await api.projects.deleteMaster(masterId).catch(() => {});
      throw error;
    }
  };
  const handleEditProject = async (updatedProject) => {
    await api.projects.updateMaster(updatedProject.projectId, { projectTitle: updatedProject.title, description: updatedProject.description });
    await api.projects.updateAllocation(updatedProject.id, toAllocationPayload(updatedProject));
    setProjects((current) => current.map((project) => project.id === updatedProject.id ? { ...project, ...updatedProject } : project));
  };
  const handleDeleteProject = async (projectId) => {
    await api.projects.deleteAllocation(projectId);
    setProjects((current) => current.filter((project) => project.id !== projectId));
    setTasks((current) => current.filter((task) => task.projectId !== projectId));
  };

  const toTaskPayload = (task) => ({
    projectAllocationID: Number(task.projectId),
    taskStatusID: Number(task.statusId) || getTaskStatusId(task.status),
    taskPriorityID: Number(task.priorityId) || getPriorityId(task.priority),
    taskTitle: task.title,
    taskDescription: task.description || null,
    assignedScore: Number(task.assignedScore) || 100,
    earnedScore: Number.isFinite(Number(task.grade)) && task.grade !== "" ? Number(task.grade) : null,
    progressPercentage: task.status === "Completed" ? 100 : Number(task.progress) || 0,
    taskAssignedDate: task.taskAssignedDate || new Date().toISOString(),
    taskStartDate: task.taskStartDate || null,
    taskDueDate: task.dueDate ? new Date(`${task.dueDate}T23:59:59`).toISOString() : null,
    taskCompletedDate: task.status === "Completed" ? task.taskCompletedDate || new Date().toISOString() : null,
    nextFollowUpDate: task.nextFollowUpDate || null,
    facultyRemarks: task.facultyRemark || null,
    studentRemarks: task.studentRemark || null,
  });
  const handleAddTask = async (task) => {
    const response = await api.tasks.create(toTaskPayload(task));
    const saved = response?.data || {};
    setTasks((current) => [...current, {
      ...task,
      id: String(saved.taskId ?? saved.taskID),
      statusId: saved.taskStatusId ?? saved.taskStatusID ?? task.statusId,
      priorityId: saved.taskPriorityId ?? saved.taskPriorityID ?? task.priorityId,
    }]);
  };
  const handleEditTask = async (updatedTask) => {
    if (role === "Student") {
      const statusId = getTaskStatusId(updatedTask.status, updatedTask.statusId);
      await api.tasks.updateStatus(updatedTask.id, statusId, Number(updatedTask.progress) || 0, updatedTask.studentRemark || null);
      setTasks((current) => current.map((task) => task.id === updatedTask.id ? { ...task, ...updatedTask, statusId } : task));
      return;
    }
    await api.tasks.update(updatedTask.id, toTaskPayload(updatedTask));
    setTasks((current) => current.map((task) => task.id === updatedTask.id ? { ...task, ...updatedTask } : task));
  };
  const handleDeleteTask = async (taskId) => {
    await api.tasks.delete(taskId);
    setTasks((current) => current.filter((task) => task.id !== taskId));
  };
  const handleToggleTaskStatus = async (taskId) => {
    const task = tasks.find((t) => t.id === taskId);
    const newStatus = task?.status === "Completed" ? "In Progress" : "Completed";
    const statusId = getTaskStatusId(newStatus);
    await api.tasks.updateStatus(taskId, statusId, newStatus === "Completed" ? 100 : task?.progress || 1);
    setTasks((current) => current.map((item) => item.id === taskId ? { ...item, status: newStatus, statusId, progress: newStatus === "Completed" ? 100 : item.progress } : item));
  };

  const handleUpdateGrade = async (projId, score, remark) => {
    const project = projects.find((item) => item.id === projId);
    if (!project) return;
    await api.projects.updateAllocation(project.id, toAllocationPayload({ ...project, score }));
    setProjects((current) => current.map((item) => item.id === projId ? { ...item, score, remark } : item));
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
          {profileUser?.avatar ? (
            <img src={profileUser.avatar} alt={userName} className="profile-avatar" style={{ objectFit: "cover", width: "64px", height: "64px", borderRadius: "50%" }} />
          ) : (
            <div className="profile-avatar">{userName.split(" ").map((p) => p[0]).join("").slice(0, 2)}</div>
          )}
          <div style={{ flex: 1 }}>
            <h1 className="page-title">{userName}</h1>
            <p className="muted-text" style={{ fontSize: "14px", marginTop: "4px" }}>
              {role} account for Student Project Management System
            </p>
            <div className="profile-grid">
              <span><strong>Email:</strong> {profileUser?.email || "—"}</span>
              <span><strong>Role:</strong> {role}</span>
              {profileUser?.mobileNumber && <span><strong>Phone:</strong> {profileUser.mobileNumber}</span>}
              <span><strong>Status:</strong> {profileUser?.isActive === false ? "Inactive" : "Active"}</span>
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
      const projectYear = String(p.startDate || "").slice(0, 4);
      const matchDate = dateFilter === "all" || projectYear === dateFilter;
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
      const columns = ["Project", "Status", "Student", "Faculty", "Progress", "Grade", "Start Date", "End Date"];
      const rows = filteredProjects.map((project) => [
        project.title, project.status, project.studentName, project.facultyName,
        project.progress, project.score, project.startDate, project.endDate,
      ]);
      const escapeCsv = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
      const csv = [columns, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\r\n");
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "spms-project-report.csv";
      link.click();
      URL.revokeObjectURL(url);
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
          <label><input type="checkbox" checked={notificationsEnabled} onChange={(event) => setNotificationsEnabled(event.target.checked)} /> Enable project reminders</label>
          <label><input type="checkbox" checked={permissions.Faculty.grade} onChange={(event) => setPermissions((current) => ({ ...current, Faculty: { ...current.Faculty, grade: event.target.checked } }))} /> Allow faculty evaluations</label>
          <label><input type="checkbox" checked={maintenanceNoticeEnabled} onChange={(event) => setMaintenanceNoticeEnabled(event.target.checked)} /> Show maintenance status notice</label>
        </div>
        <p className="settings-note">Preferences are saved in this browser. The maintenance notice is informational and does not change server availability.</p>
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
            <h1 className="dashboard-heading">Welcome, {userName}</h1>
            <p className="dashboard-copy">Manage users, roles, projects, tasks, reports, and system settings.</p>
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
    if (activeView === "students") return <ManageStudents students={assignedStudents} projects={assignedProjects} readOnly onAddStudent={handleAddStudent} onEditStudent={handleEditStudent} onDeleteStudent={handleDeleteStudent} />;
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
      <Header
        activeView={activeView}
        role={role}
        userName={userName}
        userId={loggedInUser?.userId ?? loggedInUser?.userID}
        onViewChange={setActiveView}
        onMenuToggle={() => setMobileNavOpen((open) => !open)}
        mobileNavOpen={mobileNavOpen}
        notificationsEnabled={notificationsEnabled}
        canEvaluate={permissions.Faculty.grade}
        avatar={loggedInUser?.avatar || loggedInUser?.profilePicturePath}
      />
      {maintenanceNoticeEnabled && <div className="maintenance-banner" role="status">Maintenance status notice enabled on this browser. Existing actions remain available.</div>}
      <div className="app-body">
        <Sidebar
          activeView={activeView}
          onViewChange={setActiveView}
          role={role}
          userName={userName}
          avatar={loggedInUser?.avatar || loggedInUser?.profilePicturePath}
          mobileNavOpen={mobileNavOpen}
          canEvaluate={permissions.Faculty.grade}
          onCloseMobileNav={() => setMobileNavOpen(false)}
        />
        <div className="app-content">
          <main className="main-content">{renderMainContent()}</main>
          <Footer />
        </div>
      </div>
    </div>
  );
}
