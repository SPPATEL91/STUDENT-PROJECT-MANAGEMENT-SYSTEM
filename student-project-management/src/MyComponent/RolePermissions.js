import React, { useState, useEffect } from "react";
import { Save, ShieldCheck } from "lucide-react";

export default function RolePermissions({ roles, initialPermissions, onSavePermissions }) {
  // Matrix permissions state
  const [permissions, setPermissions] = useState({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Sync initial permissions or populate defaults if any role is missing
    const updated = { ...initialPermissions };
    roles.forEach((role) => {
      if (!updated[role]) {
        updated[role] = {
          read: true,
          write: role === "Admin" || role === "Faculty",
          delete: role === "Admin",
          approve: role === "Admin" || role === "Faculty",
          grade: role === "Faculty" || role === "Admin",
        };
      }
    });
    setPermissions(updated);
  }, [roles, initialPermissions]);

  const handleToggle = (role, permissionKey) => {
    setPermissions((prev) => ({
      ...prev,
      [role]: {
        ...prev[role],
        [permissionKey]: !prev[role]?.[permissionKey],
      },
    }));
    setSaved(false);
  };

  const handleSave = () => {
    onSavePermissions(permissions);
    setSaved(true);
  };

  const permissionHeaders = [
    { key: "read", label: "Read View" },
    { key: "write", label: "Create / Edit" },
    { key: "delete", label: "Delete Records" },
    { key: "approve", label: "Approve Projects" },
    { key: "grade", label: "Grade & Scores" },
  ];

  return (
    <div className="crud-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Role & Permissions Matrix</h1>
          <p style={{ color: "#6b7280", fontSize: "14px", margin: "4px 0 0 0" }}>
            These browser preferences control which navigation items appear. The API still enforces access from each account’s assigned role.
          </p>
        </div>
        <button className="btn-spms btn-spms-primary" onClick={handleSave}>
          <Save size={16} /> Save Changes
        </button>
      </div>
      {saved && <p role="status" className="muted-text">Navigation preferences saved on this browser.</p>}

      <div className="table-responsive">
        <table className="table-spms permission-matrix">
          <thead>
            <tr>
              <th style={{ textAlign: "left", width: "200px" }}>System Role</th>
              {permissionHeaders.map((h) => (
                <th key={h.key} style={{ textAlign: "center" }}>
                  {h.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role}>
                <td style={{ fontWeight: "600", color: "#353535", textAlign: "left" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <ShieldCheck size={16} style={{ color: "#3c6e71" }} />
                    {role}
                  </div>
                </td>
                {permissionHeaders.map((h) => {
                  const isChecked = !!permissions[role]?.[h.key];
                  return (
                    <td key={h.key} style={{ textAlign: "center" }}>
                      <input
                        type="checkbox"
                        className="checkbox-spms"
                        checked={isChecked}
                        onChange={() => handleToggle(role, h.key)}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
