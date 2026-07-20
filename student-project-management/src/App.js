import { Navigate, Routes, Route } from "react-router-dom";
import SignIn from "./MyComponent/SignIn";
import SignUp from "./MyComponent/SignUp";
import ForgotPassword from "./MyComponent/ForgotPassword";
import Dashboard from "./MyComponent/Dashboard";
import AccessDenied from "./MyComponent/AccessDenied";

function getDashboardPath(role) {
  if (role === "Admin") return "/admin/dashboard";
  if (role === "Faculty") return "/faculty/dashboard";
  if (role === "Student") return "/student/dashboard";
  return "/";
}

function ProtectedRoute({ role, children }) {
  const savedUser = JSON.parse(localStorage.getItem("spmsUser") || "null");

  if (!savedUser) {
    return <Navigate to="/" replace />;
  }

  if (savedUser.role !== role) {
    return <Navigate to="/access-denied" replace />;
  }

  return children;
}

function WildcardRoute() {
  const savedUser = JSON.parse(localStorage.getItem("spmsUser") || "null");
  if (savedUser) {
    return <Navigate to="/access-denied" replace />;
  }
  return <Navigate to="/" replace />;
}

function App() {
  const savedUser = JSON.parse(localStorage.getItem("spmsUser") || "null");

  return (
    <Routes>
      <Route path="/" element={<SignIn />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/forgotpassword" element={<ForgotPassword />} />
      <Route path="/dashboard" element={<Navigate to={getDashboardPath(savedUser?.role)} replace />} />
      <Route path="/access-denied" element={<AccessDenied />} />
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute role="Admin">
            <Dashboard role="Admin" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/faculty/dashboard"
        element={
          <ProtectedRoute role="Faculty">
            <Dashboard role="Faculty" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute role="Student">
            <Dashboard role="Student" />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<WildcardRoute />} />
    </Routes>
  );
}

export default App;
