import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";
import {
  clearLearnerSession,
  dismissEmailPromptForSession,
  getLearnerSession,
  isEmailPromptDismissed,
  isValidEmailFormat,
  startPasswordlessEmailSession,
} from "../utils/learnerSession";

const EXCLUDED_PREFIXES = [
  "/owner-analytics",
  "/admin",
  "/login",
  "/signup",
  "/privacy-policy",
  "/terms-of-use",
];

function isExcludedPath(pathname) {
  const path = String(pathname || "/").toLowerCase();
  return EXCLUDED_PREFIXES.some((prefix) => path.startsWith(prefix));
}

const TOOL_PATH_PREFIXES = [
  "/teachers/lesson-plan-generator",
  "/lesson-plan-generator",
  "/teachers/worksheet-generator",
  "/teacher-math-worksheet-generator",
  "/students/mathematics",
  "/math-worksheet-generator",
  "/teachers/math-lab-generator",
  "/math-lab-generator",
  "/teachers/blueprint-generator",
  "/math-blueprint-generator",
  "/jee-mains-practice",
  "/students/jee-mains",
  "/neet-practice",
  "/students/neet-practice",
  "/math-games",
  "/students/math-games",
  "/math-mastery",
  "/students/math-mastery",
  "/science-mastery",
  "/students/science",
  "/english-story-studio",
  "/student/english-story-studio",
  "/ctet-mastery",
  "/sainik-school-mastery",
  "/career-compass",
  "/indian-gk",
  "/english-omr-master",
];

function isToolPath(pathname) {
  const path = String(pathname || "/").toLowerCase();
  return TOOL_PATH_PREFIXES.some((prefix) => path.startsWith(prefix));
}

export default function EmailAccessBar({ forceInTest = false }) {
  const location = useLocation();
  const [firebaseUser, setFirebaseUser] = useState(() => auth?.currentUser || null);
  const [learner, setLearner] = useState(() => getLearnerSession());
  const [dismissed, setDismissed] = useState(() => isEmailPromptDismissed());
  const [manualOpen, setManualOpen] = useState(false);
  const [pendingService, setPendingService] = useState(null);

  const [email, setEmail] = useState(() => getLearnerSession()?.email || "");
  const [name, setName] = useState(() => getLearnerSession()?.name || "");
  const [role, setRole] = useState(() => getLearnerSession()?.role || "Student");
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (typeof onAuthStateChanged !== "function" || !auth) return () => {};
    try {
      return onAuthStateChanged(auth, (u) => {
        setFirebaseUser(u || null);
      });
    } catch (e) {
      return () => {};
    }
  }, []);

  useEffect(() => {
    const sync = () => {
      const current = getLearnerSession();
      setLearner(current);
      if (current?.email) {
        setEmail(current.email);
        if (current.name) setName(current.name);
        if (current.role) setRole(current.role);
      }
      setDismissed(isEmailPromptDismissed());
    };
    const openModal = (evt) => {
      const detail = evt?.detail || {};
      setError("");
      if (detail.onContinue || detail.serviceName) {
        setPendingService({
          serviceName: detail.serviceName || "this module",
          onContinue: typeof detail.onContinue === "function" ? detail.onContinue : null,
        });
      } else {
        setPendingService(null);
      }
      setManualOpen(true);
    };
    window.addEventListener("se-learner-changed", sync);
    window.addEventListener("se-open-email-modal", openModal);
    return () => {
      window.removeEventListener("se-learner-changed", sync);
      window.removeEventListener("se-open-email-modal", openModal);
    };
  }, []);

  // Automatically greet/flash "Logged in as <email>" when clicking into any generation/practice tool
  useEffect(() => {
    const activeEmail = firebaseUser?.email || learner?.email || "";
    if (!activeEmail || !isToolPath(location.pathname)) return undefined;
    setToast(`Logged in as ${activeEmail}`);
    const t = window.setTimeout(() => setToast(""), 4200);
    return () => window.clearTimeout(t);
  }, [location.pathname, firebaseUser, learner]);

  if (process.env.NODE_ENV === "test" && !forceInTest) {
    return null;
  }

  const excluded = isExcludedPath(location.pathname);
  if (excluded && !manualOpen) {
    return null;
  }

  // Signed in with full Firebase account: no email prompt needed, still flash tool login toast
  if (firebaseUser) {
    return toast ? <div className="se-eab-toast" role="status">{toast}</div> : null;
  }

  // Never block initial website browsing — only open when user clicks to save email
  // OR optionally when they start a module/service.
  const shouldShowModal = manualOpen;

  const runPendingAndClear = () => {
    const cb = pendingService?.onContinue;
    setPendingService(null);
    if (typeof cb === "function") {
      cb();
    }
  };

  const handleDismiss = () => {
    dismissEmailPromptForSession();
    setDismissed(true);
    setManualOpen(false);
    setError("");
    runPendingAndClear();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!isValidEmailFormat(email)) {
      setError("Please enter a valid email address (for example, name@gmail.com).");
      return;
    }

    setSaving(true);
    try {
      const session = await startPasswordlessEmailSession({
        email,
        name,
        role,
        marketingConsent,
        currentPath: location.pathname,
      });
      setLearner(session);
      setManualOpen(false);
      setToast(`Progress saving active for ${session.email}`);
      window.setTimeout(() => setToast(""), 4000);
      runPendingAndClear();
    } catch (err) {
      setError(err?.message || "Could not save your email. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleSwitchAccount = () => {
    clearLearnerSession();
    setLearner(null);
    setEmail("");
    setName("");
    setManualOpen(true);
  };

  return (
    <>
      <style>{`
        .se-eab-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.56);
          backdrop-filter: blur(4px);
          z-index: 9998;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .se-eab-card {
          width: 100%;
          max-width: 450px;
          background: #ffffff;
          border-radius: 18px;
          box-shadow: 0 24px 60px rgba(15, 23, 42, 0.28);
          padding: 26px 24px 22px;
          position: relative;
          border: 1px solid #e2e8f0;
          font-family: system-ui, -apple-system, sans-serif;
          color: #0f172a;
        }
        .se-eab-badge {
          display: inline-block;
          background: #eef2ff;
          color: #3730a3;
          font-size: 12px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 999px;
          margin-bottom: 10px;
        }
        .se-eab-title {
          margin: 0 0 6px;
          font-size: 21px;
          font-weight: 800;
          color: #0f172a;
          line-height: 1.25;
        }
        .se-eab-sub {
          margin: 0 0 16px;
          font-size: 14px;
          color: #475569;
          line-height: 1.5;
        }
        .se-eab-label {
          display: block;
          font-size: 12px;
          font-weight: 700;
          color: #334155;
          margin-bottom: 5px;
        }
        .se-eab-input {
          width: 100%;
          box-sizing: border-box;
          padding: 10px 12px;
          border-radius: 10px;
          border: 1.5px solid #cbd5e1;
          font-size: 14px;
          margin-bottom: 12px;
          outline: none;
        }
        .se-eab-input:focus {
          border-color: #4f46e5;
          box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);
        }
        .se-eab-row {
          display: grid;
          grid-template-columns: 1fr 135px;
          gap: 10px;
        }
        .se-eab-consent {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          font-size: 12px;
          color: #475569;
          margin: 4px 0 14px;
          line-height: 1.4;
          cursor: pointer;
        }
        .se-eab-consent input {
          margin-top: 2px;
        }
        .se-eab-error {
          background: #fef2f2;
          color: #b91c1c;
          border: 1px solid #fecaca;
          border-radius: 10px;
          padding: 9px 12px;
          font-size: 13px;
          margin-bottom: 12px;
        }
        .se-eab-submit {
          width: 100%;
          background: linear-gradient(135deg, #4338ca, #2563eb);
          color: #ffffff;
          border: none;
          border-radius: 11px;
          padding: 12px 16px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
        }
        .se-eab-submit:disabled {
          opacity: 0.7;
          cursor: wait;
        }
        .se-eab-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 12px;
          gap: 8px;
          flex-wrap: wrap;
        }
        .se-eab-skip {
          background: none;
          border: none;
          color: #64748b;
          font-size: 13px;
          text-decoration: underline;
          cursor: pointer;
          padding: 4px 0;
        }
        .se-eab-pill {
          position: fixed;
          right: 16px;
          bottom: 16px;
          z-index: 9990;
          display: flex;
          align-items: center;
          gap: 8px;
          background: #0f172a;
          color: #f8fafc;
          border: 1px solid #334155;
          border-radius: 999px;
          padding: 8px 14px;
          font-size: 13px;
          font-weight: 600;
          box-shadow: 0 10px 28px rgba(15, 23, 42, 0.24);
          cursor: pointer;
        }
        .se-eab-pill.saved {
          background: #f8fafc;
          color: #0f172a;
          border-color: #cbd5e1;
          cursor: default;
        }
        .se-eab-pill-btn {
          background: #eef2ff;
          color: #3730a3;
          border: none;
          border-radius: 999px;
          padding: 3px 9px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }
        .se-eab-toast {
          position: fixed;
          left: 50%;
          bottom: 22px;
          transform: translateX(-50%);
          z-index: 9999;
          background: #065f46;
          color: #ffffff;
          padding: 10px 18px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 600;
          box-shadow: 0 10px 25px rgba(6, 95, 70, 0.3);
        }
      `}</style>

      {shouldShowModal && (
        <div
          className="se-eab-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="se-eab-heading"
        >
          <div className="se-eab-card">
            <span className="se-eab-badge">
              {pendingService?.serviceName
                ? `Optional · Starting: ${pendingService.serviceName}`
                : "Optional · Instant Access · No Password Needed"}
            </span>
            <h2 id="se-eab-heading" className="se-eab-title">
              {pendingService?.serviceName
                ? "Save Your Progress? (Optional)"
                : "Enter Your Email to Save Study Progress"}
            </h2>
            <p className="se-eab-sub">
              {pendingService?.serviceName
                ? "You can explore freely without an email. Optionally enter your email below to automatically save your scores, tests, and progress—no password needed."
                : "Optionally add your email to save your CBT tests, practice scores, stories, and worksheets—just your email, no password required."}
            </p>

            {error && <div className="se-eab-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <label className="se-eab-label" htmlFor="se-eab-email">
                Email Address *
              </label>
              <input
                id="se-eab-email"
                type="email"
                required
                autoFocus
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="se-eab-input"
              />

              <div className="se-eab-row">
                <div>
                  <label className="se-eab-label" htmlFor="se-eab-name">
                    First Name (Optional)
                  </label>
                  <input
                    id="se-eab-name"
                    type="text"
                    placeholder="e.g. Aarav / Priya"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="se-eab-input"
                  />
                </div>
                <div>
                  <label className="se-eab-label" htmlFor="se-eab-role">
                    I am a
                  </label>
                  <select
                    id="se-eab-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="se-eab-input"
                  >
                    <option value="Student">Student</option>
                    <option value="Parent">Parent</option>
                    <option value="Teacher">Teacher</option>
                  </select>
                </div>
              </div>

              <label className="se-eab-consent">
                <input
                  type="checkbox"
                  checked={marketingConsent}
                  onChange={(e) => setMarketingConsent(e.target.checked)}
                />
                <span>
                  Optional: Send me new free worksheets, exam practice tests, and updates (for
                  students under 18, parent/guardian permission required).
                </span>
              </label>

              <button type="submit" disabled={saving} className="se-eab-submit">
                {saving
                  ? "Saving..."
                  : pendingService?.serviceName
                    ? "Save Progress & Start →"
                    : "Save Progress & Continue (No Password) →"}
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                style={{
                  width: "100%",
                  marginTop: "8px",
                  background: "#f1f5f9",
                  color: "#1e293b",
                  border: "1px solid #cbd5e1",
                  borderRadius: "11px",
                  padding: "10px 16px",
                  fontSize: "14px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {pendingService?.serviceName
                  ? "Skip & Start Without Email →"
                  : "Skip & Continue Exploring"}
              </button>
            </form>

            <div className="se-eab-footer">
              <span style={{ fontSize: "11px", color: "#64748b" }}>
                100% Optional · Private &amp; secure · Never shared publicly
              </span>
            </div>
          </div>
        </div>
      )}

      {!shouldShowModal && !learner && !dismissed && (
        <button
          type="button"
          className="se-eab-pill"
          onClick={() => {
            setError("");
            setPendingService(null);
            setManualOpen(true);
          }}
        >
          Save Progress (Optional)
        </button>
      )}

      {!shouldShowModal && !learner && dismissed && (
        <button
          type="button"
          className="se-eab-pill"
          style={{ opacity: 0.85, fontSize: "12px", padding: "6px 12px" }}
          onClick={() => {
            setError("");
            setPendingService(null);
            setManualOpen(true);
          }}
        >
          Save Progress (Email)
        </button>
      )}

      {!shouldShowModal && learner && (
        <div className="se-eab-pill saved" title={`Progress saved to ${learner.email}`}>
          <span>Saved: {learner.email}</span>
          <button type="button" className="se-eab-pill-btn" onClick={handleSwitchAccount}>
            Switch
          </button>
        </div>
      )}

      {toast && <div className="se-eab-toast">{toast}</div>}
    </>
  );
}
