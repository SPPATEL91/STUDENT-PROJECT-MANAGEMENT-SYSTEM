import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BookOpenCheck, FolderKanban, GraduationCap, ListChecks, AlertCircle } from "lucide-react";
import "./SignIn.css";
import BackgroundGrid from "./BackgroundGrid";
import api from "../services/api";
import { clearAuthSession, getAuthToken, getAuthUser, setAuthSession } from "../services/authSession";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5054/api";

function SignIn() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.registeredEmail || "");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState("checking"); // "checking" | "online" | "offline"

  // Silent background API health check
  useEffect(() => {
    let cancelled = false;
    const checkApi = async () => {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        const res = await fetch(`${API_BASE}/Auth/me`, {
          signal: controller.signal,
          headers: { "Content-Type": "application/json" },
        });
        clearTimeout(timeout);
        if (!cancelled) {
          // 401 = API is up but not authenticated — that's fine, means backend is online
          setApiStatus(res.status === 401 || res.ok ? "online" : "offline");
        }
      } catch {
        if (!cancelled) setApiStatus("offline");
      }
    };
    checkApi();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const savedUser = getAuthUser();
    if (!getAuthToken()) {
      clearAuthSession();
      return;
    }

    if (savedUser?.role === "Admin") navigate("/admin/dashboard");
    else if (savedUser?.role === "Faculty") navigate("/faculty/dashboard");
    else if (savedUser?.role === "Student") navigate("/student/dashboard");
    else {
      clearAuthSession();
    }
  }, [navigate]);

  const handleSignIn = async (e) => {
    if (e) e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // 1. Call ASP.NET Core JWT Auth Login API
      const res = await api.auth.login(email, password);
      if (res && res.success && res.data) {
        const role = res.data.role;
        const dashboardPath = {
          Admin: "/admin/dashboard",
          Administrator: "/admin/dashboard",
          Faculty: "/faculty/dashboard",
          Student: "/student/dashboard",
        }[role];
        const accountId = res.data.userID || res.data.userId;
        if (!dashboardPath || !accountId || !res.data.token) {
          throw new Error("Your account does not have a supported dashboard role.");
        }
        setAuthSession(res.data.token, res.data, rememberMe);
        navigate(dashboardPath);
        return;
      }
      throw new Error(res?.message || "Invalid credentials.");
    } catch (err) {
      clearAuthSession();
      setError(err.message || "Could not sign in. Check your credentials and try again.");
    } finally {
      setLoading(false);
    }
  };

  const statusConfig = {
    checking: { color: "#f59e0b", label: "Connecting to server...", pulse: true },
    online:   { color: "#22c55e", label: "Server connected",        pulse: true },
    offline:  { color: "#ef4444", label: "Server offline",          pulse: false },
  };
  const status = statusConfig[apiStatus];

  return (
    <div className="auth-page">
      <BackgroundGrid />
      <aside className="auth-visual">
        <div className="auth-brand">
          <span className="auth-brand-mark">
            <GraduationCap size={23} />
          </span>
          Student Project Management System
        </div>

        <div>
          <h1>Coordinate projects, tasks, reviews, and progress in one calm workspace.</h1>
          <p>
            A premium role-based dashboard for administrators, faculty mentors, and students to keep academic projects moving.
          </p>
          <div className="auth-illustration">
            <div className="illustration-card">
              <FolderKanban size={26} />
              <strong>Project boards</strong>
              <span>Track allocation, ownership, and status.</span>
            </div>
            <div className="illustration-card">
              <ListChecks size={26} />
              <strong>Task reviews</strong>
              <span>Plan milestones and deadline follow-ups.</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="auth-form-panel">
        <div className="auth-card">
          <h1>Sign in</h1>
          <p>Sign in with your own account credentials. Your dashboard opens from your assigned role.</p>


          {error && (
            <div style={{ background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px", fontSize: "14px" }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSignIn}>
          <div className="auth-field">
            <label htmlFor="signInEmail">Email Address</label>
            <input
              id="signInEmail"
              type="email"
              autoComplete="username"
              required
              placeholder="name@spms.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="auth-field">
            <label htmlFor="signInPassword">Password</label>
            <input
              id="signInPassword"
              type="password"
              autoComplete="current-password"
              required
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="auth-row">
            <label>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Remember me
            </label>
            <Link to="/forgotpassword">Forgot password?</Link>
          </div>

          <button type="submit" className="auth-submit" disabled={loading}>
            <BookOpenCheck size={17} /> {loading ? "Signing In..." : "Sign In with JWT"}
          </button>
          </form>

          <div className="auth-link">
            Don't have an account?
            <Link to="/signup"> Sign up</Link>
          </div>

          {/* ── Silent API Status Indicator ─────────────────────────────── */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            gap: "7px", marginTop: "20px",
            fontSize: "12px", color: "#94a3b8", letterSpacing: "0.01em"
          }}>
            <span style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
              {/* Pulse ring (only when online or checking) */}
              {status.pulse && (
                <span style={{
                  position: "absolute", width: "14px", height: "14px",
                  borderRadius: "50%", backgroundColor: status.color,
                  opacity: 0.35,
                  animation: "spms-ping 1.5s ease-in-out infinite",
                }} />
              )}
              {/* Solid dot */}
              <span style={{
                width: "8px", height: "8px", borderRadius: "50%",
                backgroundColor: status.color,
                display: "inline-block", position: "relative",
              }} />
            </span>
            <span>{status.label}</span>
          </div>

          {/* Ping animation keyframes */}
          <style>{`
            @keyframes spms-ping {
              0%   { transform: scale(1);   opacity: 0.35; }
              70%  { transform: scale(2.2); opacity: 0;    }
              100% { transform: scale(2.2); opacity: 0;    }
            }
          `}</style>
        </div>
      </main>
    </div>
  );
}

export default SignIn;
