import "./SignIn.css";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap, MailCheck } from "lucide-react";
import BackgroundGrid from "./BackgroundGrid";

function ForgotPassword() {
  const navigate = useNavigate();

  const handleResetLink = (e) => {
    e.preventDefault();
    alert("Password reset link has been sent to your email!");
    navigate("/");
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
          <h1>Reset access without losing your place.</h1>
          <p>Send a reset link and return to the same role-based project workspace.</p>
        </div>
      </aside>

      <main className="auth-form-panel">
        <div className="auth-card">
          <h1>Forgot password</h1>

          <p>
            Enter your registered email address and we'll send you a password reset link.
          </p>

          <div className="auth-field">
            <label>Email</label>
            <input
              type="email"
              placeholder="name@example.com"
            />
          </div>

          <button className="auth-submit" onClick={handleResetLink}>
            <MailCheck size={17} /> Send Reset Link
          </button>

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
