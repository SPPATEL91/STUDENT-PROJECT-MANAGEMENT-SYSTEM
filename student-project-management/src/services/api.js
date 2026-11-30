import { clearAuthSession, getAuthToken } from "./authSession";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5054/api";

function getAuthHeaders() {
  const token = getAuthToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request(url, options = {}) {
  const headers = { ...getAuthHeaders(), ...(options.headers || {}) };
  try {
    const res = await fetch(`${API_BASE}${url}`, { ...options, headers });
    const data = await res.json().catch(() => null);

    if (!res.ok) {
      const errorMsg = data?.message || data?.errors?.[0] || "Request failed";
      throw new Error(errorMsg);
    }
    return data;
  } catch (err) {
    console.error(`API Error on ${url}:`, err);
    throw err;
  }
}

export const api = {
  // Auth Endpoints
  auth: {
    login: (email, password) =>
      request("/Auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    registerStudent: (data) => request("/Auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
    me: () => request("/Auth/me"),
    logout: () => {
      clearAuthSession();
    },
  },

  // Dashboard Endpoints
  dashboard: {
    getAdmin: () => request("/Dashboard/admin"),
    getFaculty: (facultyId) => request(`/Dashboard/faculty/${facultyId}`),
    getStudent: (studentId) => request(`/Dashboard/student/${studentId}`),
    getReports: () => request("/Dashboard/reports/grade-distribution"),
    getOverdueTasks: () => request("/Dashboard/reports/overdue-tasks"),
  },

  // Role Endpoints
  roles: {
    getAll: () => request("/Role/all"),
    getPaged: (params = "") => request(`/Role?${params}`),
    getById: (id) => request(`/Role/${id}`),
    create: (data) => request("/Role", { method: "POST", body: JSON.stringify(data) }),
    update: (id, data) => request(`/Role/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id) => request(`/Role/${id}`, { method: "DELETE" }),
  },

  // User Endpoints
  users: {
    getAll: () => request("/User/all"),
    getPaged: (params = "") => request(`/User?${params}`),
    getStudents: () => request("/User/students"),
    getFaculty: () => request("/User/faculty"),
    getById: (id) => request(`/User/${id}`),
    create: (data) => request("/User", { method: "POST", body: JSON.stringify(data) }),
    update: (id, data) => request(`/User/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    toggleStatus: (id) => request(`/User/${id}/status`, { method: "PATCH" }),
    delete: (id) => request(`/User/${id}`, { method: "DELETE" }),
  },

  userTypes: {
    getAll: () => request("/UserType"),
  },

  // Projects / ProjectAllocations
  projects: {
    getAllAllocations: () => request("/ProjectAllocation/all"),
    getPagedAllocations: (params = "") => request(`/ProjectAllocation?${params}`),
    getAllMasters: () => request("/ProjectMaster/all"),
    createMaster: (data) => request("/ProjectMaster", { method: "POST", body: JSON.stringify(data) }),
    updateMaster: (id, data) => request(`/ProjectMaster/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    deleteMaster: (id) => request(`/ProjectMaster/${id}`, { method: "DELETE" }),
    createAllocation: (data) => request("/ProjectAllocation", { method: "POST", body: JSON.stringify(data) }),
    updateAllocation: (id, data) => request(`/ProjectAllocation/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    deleteAllocation: (id) => request(`/ProjectAllocation/${id}`, { method: "DELETE" }),
  },

  // Tasks
  tasks: {
    getAll: () => request("/Task/all"),
    getPaged: (params = "") => request(`/Task?${params}`),
    getById: (id) => request(`/Task/${id}`),
    create: (data) => request("/Task", { method: "POST", body: JSON.stringify(data) }),
    update: (id, data) => request(`/Task/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    updateStatus: (id, statusId, progress = null, remarks = null) =>
      request(`/Task/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ taskStatusID: statusId, progressPercentage: progress, remarks }),
      }),
    delete: (id) => request(`/Task/${id}`, { method: "DELETE" }),
  },

  // Task Priorities & Statuses
  priorities: {
    getAll: () => request("/TaskPriority"),
    create: (data) => request("/TaskPriority", { method: "POST", body: JSON.stringify(data) }),
    update: (id, data) => request(`/TaskPriority/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id) => request(`/TaskPriority/${id}`, { method: "DELETE" }),
  },

  statuses: {
    getAll: () => request("/TaskStatus"),
  },
};

export default api;
