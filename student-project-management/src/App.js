import { Navigate, Routes, Route } from "react-router-dom";
import { useEffect, useState } from "react";
import SignIn from "./MyComponent/SignIn";
import SignUp from "./MyComponent/SignUp";
import ForgotPassword from "./MyComponent/ForgotPassword";
import Dashboard from "./MyComponent/Dashboard";
import AccessDenied from "./MyComponent/AccessDenied";
import api from "./services/api";
import { clearAuthSession, getAuthToken, getAuthUser, saveAuthUser } from "./services/authSession";

function getSavedUser() {
  return getAuthUser();
}

function getDashboardPath(role) {
  if (role === "Admin") return "/admin/dashboard";
  if (role === "Faculty") return "/faculty/dashboard";
  if (role === "Student") return "/student/dashboard";
  return "/";
}

function ProtectedRoute({ role, children }) {
  const savedUser = getSavedUser();
  const savedToken = getAuthToken();
  const [session, setSession] = useState(() => ({ loading: Boolean(savedToken), user: null }));

  useEffect(() => {
    let active = true;
    if (!savedToken || !savedUser) {
      clearAuthSession();
      setSession({ loading: false, user: null });
      return () => { active = false; };
    }
    setSession({ loading: true, user: null });
    api.auth.me()
      .then((response) => {
        const user = response?.data;
        if (!response?.success || !user?.role || !(user.userID || user.userId)) {
          throw new Error("The signed-in account could not be verified.");
        }
        saveAuthUser(user);
        if (active) setSession({ loading: false, user });
      })
      .catch(() => {
        clearAuthSession();
        if (active) setSession({ loading: false, user: null });
      });
    return () => { active = false; };
  }, [savedToken]);

  if (!savedUser || !savedToken) {
    return <Navigate to="/" replace />;
  }
  if (session.loading) return <main className="auth-form-panel" aria-live="polite">Verifying your account…</main>;
  if (!session.user) return <Navigate to="/" replace />;

  if (session.user.role !== role) {
    return <Navigate to={getDashboardPath(session.user.role)} replace />;
  }

  return children;
}

function WildcardRoute() {
  const savedUser = getSavedUser();
  if (savedUser && getAuthToken()) {
    return <Navigate to="/access-denied" replace />;
  }
  return <Navigate to="/" replace />;
}

function App() {
  const savedUser = getSavedUser();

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
