import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { BookOpenCheck, FolderKanban, GraduationCap, ListChecks } from "lucide-react";
import "./SignIn.css";
import BackgroundGrid from "./BackgroundGrid";

function SignIn() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState("Admin");
  const [email, setEmail] = useState("admin@spms.com");
  const [password, setPassword] = useState("password");
  const [rememberMe, setRememberMe] = useState(true);

  const roleUsers = {
    Admin: { name: "Smit Pipalava", email: "admin@spms.com", role: "Admin", avatar: "/smit.png" },
    Faculty: { name: "Prof.Madhuresh Fichadiya", email: "faculty@spms.com", role: "Faculty" },
    Student: { name: "Devis Lakkad", email: "student@spms.com", role: "Student" },
  };

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("spmsUser") || "null");
    if (savedUser) {
      if (savedUser.role === "Admin") navigate("/admin/dashboard");
      else if (savedUser.role === "Faculty") navigate("/faculty/dashboard");
      else if (savedUser.role === "Student") navigate("/student/dashboard");
    }
  }, [navigate]);

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setEmail(roleUsers[role].email);
  };

  const handleSignIn = () => {
    const user = { ...roleUsers[selectedRole], email: email || roleUsers[selectedRole].email };
    localStorage.setItem("spmsUser", JSON.stringify(user));

    if (selectedRole === "Admin") navigate("/admin/dashboard");
    if (selectedRole === "Faculty") navigate("/faculty/dashboard");
    if (selectedRole === "Student") navigate("/student/dashboard");
  };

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
          <p>Welcome back. Choose your role and continue to your dashboard.</p>

          <div className="auth-role-group">
            {["Admin", "Faculty", "Student"].map((role) => (
              <button
                type="button"
                key={role}
                className={`auth-role-option ${selectedRole === role ? "active" : ""}`}
                onClick={() => handleRoleSelect(role)}
              >
                {role}
              </button>
            ))}
          </div>

          <div className="auth-field">
            <label>Email</label>
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="auth-field">
            <label>Password</label>
            <input
              type="password"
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

          <button className="auth-submit" onClick={handleSignIn}>
            <BookOpenCheck size={17} /> Sign In
          </button>

          <div className="auth-link">
            Don't have an account?
            <Link to="/signup"> Sign up</Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default SignIn;
