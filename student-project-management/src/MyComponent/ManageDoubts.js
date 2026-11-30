import React, { useState } from "react";
import { MessageSquare, Send, CheckCircle2, AlertCircle, HelpCircle, X } from "lucide-react";
import "./ManageDoubts.css";
import useModalAccessibility from "./useModalAccessibility";

export default function ManageDoubts({ doubts, projects, students, faculty, onAskDoubt, onReplyDoubt, userRole = "Admin" }) {
  const loggedInUser = JSON.parse(localStorage.getItem("spmsUser") || "null");
  const userName = loggedInUser?.name || "";

  const [questionText, setQuestionText] = useState("");
  const [replyText, setReplyText] = useState("");
  const [activeDoubt, setActiveDoubt] = useState(null);
  const [showReplyModal, setShowReplyModal] = useState(false);
  useModalAccessibility(showReplyModal, () => setShowReplyModal(false));

  // Student resolution logic
  const studentRecord = students.find((s) => s.name === userName);
  const studentProject = studentRecord ? projects.find((p) => p.studentId === studentRecord.id) : null;
  const facultyAdvisor = studentProject ? faculty.find((f) => f.id === studentProject.facultyId) : null;

  // Faculty resolution logic
  const facultyRecord = faculty.find((f) => f.name === userName);

  // Filter doubts based on role
  const displayDoubts = doubts.filter((d) => {
    if (userRole === "Student") {
      return d.studentName === userName;
    }
    if (userRole === "Faculty") {
      return d.facultyId === facultyRecord?.id;
    }
    // Admin can see everything
    return true;
  });

  const handleAskSubmit = (e) => {
    e.preventDefault();
    if (!questionText.trim()) return;

    if (!studentProject || !facultyAdvisor) {
      alert("You need to be assigned to a project and faculty advisor to ask doubts.");
      return;
    }

    const newDoubt = {
      id: Date.now().toString(),
      projectId: studentProject.id,
      studentId: studentRecord.id,
      studentName: studentRecord.name,
      facultyId: studentProject.facultyId,
      question: questionText,
      answer: "",
      status: "Unresolved",
      createdAt: new Date().toISOString().split("T")[0]
    };

    onAskDoubt(newDoubt);
    setQuestionText("");
    alert("Doubt submitted successfully to your faculty advisor!");
  };

  const handleReplyOpen = (doubt) => {
    setActiveDoubt(doubt);
    setReplyText(doubt.answer || "");
    setShowReplyModal(true);
  };

  const handleReplySubmit = (e) => {
    e.preventDefault();
    if (!replyText.trim() || !activeDoubt) return;

    onReplyDoubt(activeDoubt.id, replyText);
    setShowReplyModal(false);
    setActiveDoubt(null);
    setReplyText("");
    alert("Reply submitted successfully!");
  };

  function getProjectTitle(projId) {
    const proj = projects.find((p) => p.id === projId);
    return proj ? proj.title : "Unknown Project";
  }

  return (
    <div className="spms-doubts-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Doubts & Q&A Workspace</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "4px" }}>
            {userRole === "Student"
              ? "Ask technical and project questions directly to your assigned mentor, and review feedback."
              : "Review, reply, and resolve queries submitted by students under your supervision."}
          </p>
        </div>
      </div>

      {userRole === "Student" ? (
        <div className="doubts-layout">
          {/* Ask Doubts Form */}
          <div className="doubts-panel">
            <h3 className="doubts-panel-title">
              <HelpCircle size={18} style={{ color: "var(--primary-secondary)" }} />
              Ask a Doubt
            </h3>
            
            {studentProject && facultyAdvisor ? (
              <div style={{ marginBottom: "16px", padding: "12px", background: "var(--hover)", borderRadius: "10px", fontSize: "13px" }}>
                <div><strong>Assigned Project:</strong> {studentProject.title}</div>
                <div style={{ marginTop: "4px" }}><strong>Mentor:</strong> {facultyAdvisor.name} ({facultyAdvisor.dept})</div>
              </div>
            ) : (
              <div style={{ marginBottom: "16px", padding: "12px", background: "rgba(239, 68, 68, 0.08)", color: "var(--danger)", borderRadius: "10px", fontSize: "13px", display: "flex", gap: "8px", alignItems: "center" }}>
                <AlertCircle size={16} />
                <span>No project or advisor assigned yet. You cannot ask doubts.</span>
              </div>
            )}

            <form onSubmit={handleAskSubmit} className="doubt-form">
              <div>
                <label style={{ fontSize: "13px", fontWeight: "700", display: "block", marginBottom: "8px" }}>Your Question</label>
                <textarea
                  className="doubt-textarea"
                  placeholder="Type your question or query here. Be as detailed as possible..."
                  rows={5}
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  disabled={!studentProject || !facultyAdvisor}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn-doubts-submit"
                disabled={!studentProject || !facultyAdvisor || !questionText.trim()}
              >
                <Send size={15} /> Send Doubt
              </button>
            </form>
          </div>

          {/* Doubt History */}
          <div className="doubts-panel">
            <h3 className="doubts-panel-title">
              <MessageSquare size={18} style={{ color: "var(--primary-secondary)" }} />
              Doubt History ({displayDoubts.length})
            </h3>
            <div className="doubts-list">
              {displayDoubts.map((doubt) => (
                <div className={`doubt-card status-${doubt.status.toLowerCase()}`} key={doubt.id}>
                  <div className="doubt-card-header">
                    <div className="doubt-meta">
                      <span className="doubt-date">Asked on: {doubt.createdAt}</span>
                    </div>
                    <span className={`doubt-status-badge ${doubt.status.toLowerCase()}`}>{doubt.status}</span>
                  </div>

                  <div className="doubt-question-box">
                    <span className="task-drawer-label" style={{ color: "var(--primary-secondary)" }}>Your Query</span>
                    <p className="doubt-question-text">{doubt.question}</p>
                  </div>

                  <div className="doubt-answer-box">
                    <span className="task-drawer-label" style={{ color: "var(--success)" }}>Advisor's Reply</span>
                    {doubt.answer ? (
                      <p className="doubt-answer-text">{doubt.answer}</p>
                    ) : (
                      <p className="doubt-empty-answer">Waiting for response from advisor...</p>
                    )}
                  </div>
                </div>
              ))}

              {displayDoubts.length === 0 && (
                <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--text-secondary)" }}>
                  <HelpCircle size={32} style={{ opacity: 0.3, marginBottom: "12px" }} />
                  <h4>No Doubts Asked</h4>
                  <p style={{ fontSize: "13px", marginTop: "4px" }}>Submit your first doubt in the form on the left.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Faculty View */
        <div className="doubts-panel">
          <h3 className="doubts-panel-title">
            <MessageSquare size={18} style={{ color: "var(--primary-secondary)" }} />
            Student Doubts Inbox ({displayDoubts.length})
          </h3>

          <div className="doubts-list">
            {displayDoubts.map((doubt) => (
              <div className={`doubt-card status-${doubt.status.toLowerCase()}`} key={doubt.id}>
                <div className="doubt-card-header">
                  <div className="doubt-meta">
                    <span className="doubt-student-name">Student: {doubt.studentName}</span>
                    <span className="doubt-project">Project: {getProjectTitle(doubt.projectId)}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span className="doubt-date">Asked: {doubt.createdAt}</span>
                    <span className={`doubt-status-badge ${doubt.status.toLowerCase()}`}>{doubt.status}</span>
                  </div>
                </div>

                <div className="doubt-question-box">
                  <span className="task-drawer-label">Query</span>
                  <p className="doubt-question-text">{doubt.question}</p>
                </div>

                {doubt.answer ? (
                  <div className="doubt-answer-box">
                    <span className="task-drawer-label">Your Reply</span>
                    <p className="doubt-answer-text">{doubt.answer}</p>
                  </div>
                ) : (
                  <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "12px" }}>
                    <button
                      className="btn-spms btn-spms-primary"
                      style={{ padding: "6px 14px", fontSize: "13px", margin: 0 }}
                      onClick={() => handleReplyOpen(doubt)}
                    >
                      <MessageSquare size={14} /> Reply to Student
                    </button>
                  </div>
                )}
              </div>
            ))}

            {displayDoubts.length === 0 && (
              <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-secondary)" }}>
                <CheckCircle2 size={36} style={{ color: "var(--success)", marginBottom: "12px", opacity: 0.7 }} />
                <h4>All Cleared!</h4>
                <p style={{ fontSize: "13px", marginTop: "4px" }}>There are no queries or student doubts at this time.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reply Modal Dialog */}
      {showReplyModal && activeDoubt && (
        <div className="modal-backdrop-spms">
          <div className="modal-content-spms" style={{ maxWidth: "500px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2 className="modal-title" style={{ margin: 0, fontSize: "20px" }}>Write Query Response</h2>
              <button
                style={{ background: "none", border: 0, cursor: "pointer", color: "var(--text-secondary)" }}
                onClick={() => { setShowReplyModal(false); setActiveDoubt(null); }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ marginBottom: "18px", padding: "12px", background: "var(--hover)", borderRadius: "10px" }}>
              <div style={{ fontSize: "12px", fontWeight: "700", textTransform: "uppercase", color: "var(--text-secondary)" }}>Doubt by {activeDoubt.studentName}</div>
              <p style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-primary)", marginTop: "6px", fontStyle: "italic" }}>
                "{activeDoubt.question}"
              </p>
            </div>

            <form onSubmit={handleReplySubmit} className="doubt-form">
              <div>
                <label htmlFor="replyText" style={{ fontSize: "13px", fontWeight: "700", display: "block", marginBottom: "8px" }}>Your Answer</label>
                <textarea
                  id="replyText"
                  className="doubt-textarea"
                  placeholder="Provide feedback, instructions, or resolution details..."
                  rows={5}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  required
                />
              </div>

              <div className="modal-actions-spms">
                <button
                  type="button"
                  className="btn-spms btn-spms-secondary"
                  onClick={() => { setShowReplyModal(false); setActiveDoubt(null); }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-spms btn-spms-primary" style={{ background: "var(--primary-secondary)" }}>
                  Submit Response
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
