import "./SignIn.css";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap, ShieldAlert } from "lucide-react";
import BackgroundGrid from "./BackgroundGrid";

function ForgotPassword() {
  const navigate = useNavigate();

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
          <h1>Reset access without losing your place.</h1>
          <p>Send a reset link and return to the same role-based project workspace.</p>
        </div>
      </aside>

      <main className="auth-form-panel">
        <div className="auth-card">
          <h1>Forgot password</h1>

            <div role="status" className="auth-error-message">
              <ShieldAlert size={18} /> Email password reset is not configured. Contact your SPMS administrator to restore account access.
            </div>

          <div className="auth-link">
            Remember your password?
            <Link to="/"> Sign in</Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default ForgotPassword;
