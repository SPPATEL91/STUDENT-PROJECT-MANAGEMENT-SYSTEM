import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import "./HSF.css";
import { getAuthUser } from "../services/authSession";

export default function AccessDenied() {
  const user = getAuthUser();

  const getHomePath = () => {
    if (user?.role === "Admin") return "/admin/dashboard";
    if (user?.role === "Faculty") return "/faculty/dashboard";
    if (user?.role === "Student") return "/student/dashboard";
    return "/";
  };

  return (
    <div className="access-page">
      <div className="access-card">
        <div className="access-icon">
          <ShieldAlert size={30} />
        </div>
        <h1>Access Denied</h1>
        <p>You do not have permission to open this dashboard with your current role.</p>
        <Link className="btn-spms btn-spms-primary" to={getHomePath()}>
          Go Back
        </Link>
      </div>
    </div>
  );
}
