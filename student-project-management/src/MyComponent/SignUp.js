import "./SignIn.css";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap, UserPlus } from "lucide-react";
import BackgroundGrid from "./BackgroundGrid";

function SignUp() {
  const navigate = useNavigate();

  const handleSignUp = (e) => {
    e.preventDefault();
    alert("Account created successfully! Please sign in.");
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
          <h1>Create access for a cleaner academic workflow.</h1>
          <p>Register a user account while keeping the same simple demo flow already in this frontend.</p>
        </div>
      </aside>

      <main className="auth-form-panel">
        <div className="auth-card">
          <h1>Create account</h1>
          <p>Join Student Project Management and continue to sign in.</p>

          <div className="auth-field">
            <label>Full Name</label>
            <input type="text" placeholder="Smit Pipalava" />
          </div>
          <div className="auth-field">
            <label>Email</label>
            <input type="email" placeholder="name@example.com" />
          </div>
          <div className="auth-field">
            <label>Password</label>
            <input type="password" placeholder="Create password" />
          </div>
          <div className="auth-field">
            <label>Confirm Password</label>
            <input type="password" placeholder="Confirm password" />
          </div>

          <button className="auth-submit" onClick={handleSignUp}>
            <UserPlus size={17} /> Sign Up
          </button>

          <div className="auth-link">
            Already have an account?
            <Link to="/"> Sign in</Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default SignUp;
