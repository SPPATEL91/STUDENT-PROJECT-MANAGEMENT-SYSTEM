import "./SignIn.css";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap, UserPlus } from "lucide-react";
import BackgroundGrid from "./BackgroundGrid";
import api from "../services/api";

function SignUp() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirmPassword: "", mobileNumber: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const updateField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("The passwords do not match.");
      return;
    }
    if (form.password.length < 10) {
      setError("Use a password with at least 10 characters.");
      return;
    }
    setLoading(true);
    try {
      await api.auth.registerStudent({ fullName: form.fullName, email: form.email, password: form.password, mobileNumber: form.mobileNumber });
      navigate("/", { state: { registeredEmail: form.email } });
    } catch (requestError) {
      setError(requestError.message || "Could not create the account. Please try again.");
    } finally {
      setLoading(false);
    }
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
            <p>Create a student account and sign in with your own credentials.</p>
            {error && <div role="alert" className="auth-error-message">{error}</div>}

          <form onSubmit={handleSignUp}>
          <div className="auth-field">
            <label htmlFor="signupName">Full Name</label>
            <input id="signupName" type="text" autoComplete="name" required maxLength={100} value={form.fullName} onChange={updateField("fullName")} />
          </div>
          <div className="auth-field">
            <label htmlFor="signupEmail">Email</label>
            <input id="signupEmail" type="email" autoComplete="email" required maxLength={100} value={form.email} onChange={updateField("email")} />
          </div>
          <div className="auth-field">
            <label htmlFor="signupMobile">Mobile Number</label>
            <input id="signupMobile" type="tel" autoComplete="tel" required maxLength={15} value={form.mobileNumber} onChange={updateField("mobileNumber")} />
          </div>
          <div className="auth-field">
            <label htmlFor="signupPassword">Password</label>
            <input id="signupPassword" type="password" autoComplete="new-password" required minLength={10} value={form.password} onChange={updateField("password")} />
          </div>
          <div className="auth-field">
            <label htmlFor="signupPasswordConfirm">Confirm Password</label>
            <input id="signupPasswordConfirm" type="password" autoComplete="new-password" required minLength={10} value={form.confirmPassword} onChange={updateField("confirmPassword")} />
          </div>

          <button type="submit" className="auth-submit" disabled={loading}>
            <UserPlus size={17} /> {loading ? "Creating account…" : "Create student account"}
          </button>
          </form>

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
