import React, { useState } from "react";
import { Plus, Edit2, Trash2, ArrowUp, ArrowDown, Sparkles, Check } from "lucide-react";
import "./ManageTasks.css"; // Reuse modal and form styling
import useModalAccessibility from "./useModalAccessibility";

const COLOR_PRESETS = [
  { name: "Red", value: "#dc2626" },
  { name: "Orange", value: "#ea580c" },
  { name: "Amber", value: "#ca8a04" },
  { name: "Green", value: "#16a34a" },
  { name: "Teal", value: "#0d9488" },
  { name: "Blue", value: "#2563eb" },
  { name: "Indigo", value: "#4f46e5" },
  { name: "Purple", value: "#7c3aed" },
  { name: "Pink", value: "#db2777" },
  { name: "Gray", value: "#4b5563" }
];

export default function ManagePriorities({ priorityLevels, onUpdatePriorityLevels, userRole = "Faculty" }) {
  const [showModal, setShowModal] = useState(false);
  useModalAccessibility(showModal, () => setShowModal(false));
  const [isEdit, setIsEdit] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  
  const [formData, setFormData] = useState({
    name: "",
    color: "#2563eb"
  });

  const handleOpenAdd = () => {
    setFormData({
      name: "",
      color: "#2563eb"
    });
    setIsEdit(false);
    setShowModal(true);
  };

  const handleOpenEdit = (level) => {
    setFormData({
      name: level.name,
      color: level.color
    });
    setSelectedId(level.id);
    setIsEdit(true);
    setShowModal(true);
  };

  const handleDelete = (level) => {
    if (priorityLevels.length <= 1) {
      alert("At least one priority level must remain in the system.");
      return;
    }
    if (window.confirm(`Are you sure you want to delete priority "${level.name}"? All tasks using this priority will automatically fallback.`)) {
      const updated = priorityLevels.filter((p) => p.id !== level.id);
      onUpdatePriorityLevels(updated, level.name);
    }
  };

  const handleMoveUp = (index) => {
    if (index === 0) return;
    const updated = [...priorityLevels];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;
    onUpdatePriorityLevels(updated);
  };

  const handleMoveDown = (index) => {
    if (index === priorityLevels.length - 1) return;
    const updated = [...priorityLevels];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;
    onUpdatePriorityLevels(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const duplicate = priorityLevels.find(
      (p) => p.name.toLowerCase() === formData.name.trim().toLowerCase() && (!isEdit || p.id !== selectedId)
    );
    if (duplicate) {
      alert(`A priority level named "${formData.name}" already exists.`);
      return;
    }

    if (isEdit) {
      const updated = priorityLevels.map((p) => 
        p.id === selectedId ? { ...p, name: formData.name.trim(), color: formData.color } : p
      );
      onUpdatePriorityLevels(updated);
    } else {
      const newLevel = {
        id: Date.now().toString(),
        name: formData.name.trim(),
        color: formData.color
      };
      onUpdatePriorityLevels([...priorityLevels, newLevel]);
    }
    setShowModal(false);
  };

  const getBadgeStyle = (color) => {
    const baseColor = color.startsWith("#") ? color : "#64748b";
    return {
      backgroundColor: `${baseColor}14`, // 8% opacity
      color: baseColor,
      borderColor: `${baseColor}33`, // 20% opacity
      borderStyle: "solid",
      borderWidth: "1px",
      padding: "6px 14px",
      borderRadius: "999px",
      fontSize: "11px",
      fontWeight: "800",
      letterSpacing: "0.5px",
      display: "inline-flex",
      alignItems: "center",
      textTransform: "uppercase",
      boxShadow: "0 1px 2px rgba(0,0,0,0.03)"
    };
  };

  return (
    <div className="spms-tasks-container">
      <div className="page-header" style={{ marginBottom: "12px" }}>
        <div>
          <h1 className="page-title">Personalize Priority Levels</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "4px" }}>
            Add, modify, and sort priority tags. The order below represents the priority hierarchy, from highest to lowest rank.
          </p>
        </div>
        <button className="btn-spms btn-spms-primary" onClick={handleOpenAdd}>
          <Plus size={16} /> Add Priority Level
        </button>
      </div>

      {/* Modern Gradient Information Card */}
      <div style={{
        background: "linear-gradient(135deg, rgba(60, 110, 113, 0.08), rgba(40, 75, 99, 0.08))",
        border: "1px solid rgba(60, 110, 113, 0.15)",
        borderRadius: "16px",
        padding: "20px",
        display: "flex",
        alignItems: "center",
        gap: "16px",
        marginBottom: "8px"
      }}>
        <div style={{
          backgroundColor: "var(--surface)",
          color: "var(--primary-secondary)",
          width: "48px",
          height: "48px",
          borderRadius: "12px",
          display: "grid",
          placeItems: "center",
          boxShadow: "var(--shadow-sm)"
        }}>
          <Sparkles size={20} />
        </div>
        <div style={{ flex: 1 }}>
          <h4 style={{ margin: 0, fontWeight: "700", color: "var(--primary-dark)", fontSize: "15px" }}>Priority Hierarchy & Sort Rule</h4>
          <p style={{ margin: "4px 0 0 0", color: "var(--text-secondary)", fontSize: "13px", lineHeight: "1.4" }}>
            The order of priorities in this list defines the sorting hierarchy. Students will see their task boards sorted automatically with the highest priority levels shown first. Drag or use the up/down arrows to adjust hierarchy rank.
          </p>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table-spms">
          <thead>
            <tr>
              <th style={{ width: "120px", textAlign: "center" }}>Rank Order</th>
              <th>Priority Label</th>
              <th>Preview Badge</th>
              <th>Color Code</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {priorityLevels.map((level, idx) => (
              <tr key={level.id}>
                <td style={{ textAlign: "center", fontWeight: "700", color: "var(--text-secondary)" }}>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                    <span style={{ minWidth: "16px", fontSize: "14px" }}>{idx + 1}</span>
                    <div style={{ display: "inline-flex", flexDirection: "column", gap: "2px" }}>
                      <button 
                        className="btn-spms btn-spms-secondary" 
                        style={{ padding: "3px", borderRadius: "6px", display: "grid", placeItems: "center", border: "1px solid var(--border)" }} 
                        disabled={idx === 0} 
                        onClick={() => handleMoveUp(idx)}
                        title="Increase Rank"
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button 
                        className="btn-spms btn-spms-secondary" 
                        style={{ padding: "3px", borderRadius: "6px", display: "grid", placeItems: "center", border: "1px solid var(--border)" }} 
                        disabled={idx === priorityLevels.length - 1} 
                        onClick={() => handleMoveDown(idx)}
                        title="Decrease Rank"
                      >
                        <ArrowDown size={12} />
                      </button>
                    </div>
                  </div>
                </td>
                <td>
                  <strong style={{ fontSize: "15px", color: "var(--text-primary)" }}>{level.name}</strong>
                  {idx === 0 && <span style={{ fontSize: "11px", color: "var(--danger)", marginLeft: "8px", fontWeight: "700", textTransform: "uppercase", padding: "2px 6px", background: "rgba(220,38,38,0.1)", borderRadius: "4px" }}>(Highest)</span>}
                  {idx === priorityLevels.length - 1 && <span style={{ fontSize: "11px", color: "var(--text-secondary)", marginLeft: "8px", fontWeight: "700", textTransform: "uppercase", padding: "2px 6px", background: "var(--border)", borderRadius: "4px" }}>(Lowest)</span>}
                </td>
                <td>
                  <span style={getBadgeStyle(level.color)}>
                    <span style={{ display: "inline-block", width: "6px", height: "6px", borderRadius: "50%", backgroundColor: level.color, marginRight: "8px" }} />
                    {level.name}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ display: "inline-block", width: "12px", height: "12px", borderRadius: "50%", backgroundColor: level.color, border: "1px solid var(--border)" }}></span>
                    <code style={{ fontSize: "13px", fontFamily: "monospace", color: "var(--text-secondary)", background: "var(--page-bg)", padding: "2px 6px", borderRadius: "4px" }}>{level.color}</code>
                  </div>
                </td>
                <td style={{ textAlign: "right" }}>
                  <div style={{ display: "inline-flex", gap: "6px" }}>
                    <button className="btn-spms btn-spms-warning" style={{ padding: "6px 10px" }} onClick={() => handleOpenEdit(level)} title="Edit Priority">
                      <Edit2 size={12} />
                    </button>
                    <button className="btn-spms btn-spms-danger" style={{ padding: "6px 10px" }} disabled={priorityLevels.length <= 1} onClick={() => handleDelete(level)} title="Delete Priority">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {priorityLevels.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Sparkles size={32} />
          </div>
          <h3>No Priority Levels</h3>
          <p>Please add a priority level using the button above.</p>
        </div>
      )}

      {/* Add / Edit Priority Level Modal */}
      {showModal && (
        <div className="modal-backdrop-spms">
          <div className="modal-content-spms" style={{ maxWidth: "460px", transform: "scale(1)", transition: "transform 0.3s ease" }}>
            <h2 className="modal-title">{isEdit ? "Edit Priority Level" : "Create Priority Level"}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group-spms">
                <label htmlFor="prioName">Priority Label</label>
                <input
                  id="prioName"
                  type="text"
                  className="form-control-spms"
                  placeholder="e.g. Critical, High, Urgent..."
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  maxLength={20}
                  required
                />
              </div>

              <div className="form-group-spms">
                <label>Select Preset Color</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "8px" }}>
                  {COLOR_PRESETS.map((preset) => {
                    const isActive = formData.color.toLowerCase() === preset.value.toLowerCase();
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        style={{
                          width: "36px",
                          height: "36px",
                          borderRadius: "50%",
                          backgroundColor: preset.value,
                          border: "2px solid var(--surface)",
                          cursor: "pointer",
                          display: "grid",
                          placeItems: "center",
                          boxShadow: isActive ? `0 0 0 2px ${preset.value}` : "0 1px 3px rgba(0,0,0,0.15)",
                          transform: isActive ? "scale(1.15)" : "scale(1)",
                          transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)"
                        }}
                        title={preset.name}
                        onClick={() => setFormData({ ...formData, color: preset.value })}
                      >
                        {isActive && (
                          <Check size={14} color="#ffffff" style={{ filter: "drop-shadow(0px 1px 1.5px rgba(0,0,0,0.3))" }} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="form-group-spms">
                <label htmlFor="customColor">Custom Color Picker / Hex</label>
                <div style={{ display: "flex", gap: "10px", marginTop: "6px" }}>
                  <input
                    type="color"
                    style={{ width: "42px", height: "42px", padding: 0, border: "1px solid var(--border)", borderRadius: "8px", cursor: "pointer", backgroundColor: "transparent" }}
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  />
                  <input
                    id="customColor"
                    type="text"
                    className="form-control-spms"
                    style={{ flex: 1, textTransform: "uppercase" }}
                    placeholder="#HEXCODE"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    pattern="^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"
                    required
                  />
                </div>
              </div>

              {/* Badge Preview Card */}
              <div style={{ backgroundColor: "var(--page-bg)", padding: "16px", borderRadius: "12px", border: "1px solid var(--border)", marginBottom: "24px" }}>
                <span style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", color: "var(--text-secondary)", display: "block", marginBottom: "8px" }}>Live Badge Preview</span>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "40px" }}>
                  <span style={getBadgeStyle(formData.color)}>
                    <span style={{ display: "inline-block", width: "6px", height: "6px", borderRadius: "50%", backgroundColor: formData.color, marginRight: "8px" }} />
                    {formData.name.trim() || "Priority Preview"}
                  </span>
                </div>
              </div>

              <div className="modal-actions-spms">
                <button type="button" className="btn-spms btn-spms-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-spms btn-spms-primary">
                  {isEdit ? "Update Level" : "Add Level"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
