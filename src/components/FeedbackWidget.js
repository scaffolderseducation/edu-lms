import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { getActiveUserEmail } from "../utils/learnerSession";

const CATEGORIES = [
  "Missing Topic / Feature",
  "Tool Improvement",
  "Bug / Error",
  "General Suggestion",
];

export default function FeedbackWidget({ forceInTest = false }) {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    const syncEmail = () => {
      const active = getActiveUserEmail();
      if (active) setEmail((prev) => prev || active);
    };
    syncEmail();
    window.addEventListener("se-learner-changed", syncEmail);
    const openListener = () => {
      syncEmail();
      setError("");
      setOpen(true);
    };
    window.addEventListener("se-open-feedback-modal", openListener);
    return () => {
      window.removeEventListener("se-learner-changed", syncEmail);
      window.removeEventListener("se-open-feedback-modal", openListener);
    };
  }, []);

  if (process.env.NODE_ENV === "test" && !forceInTest) {
    return null;
  }

  const pathLower = String(location.pathname || "/").toLowerCase();
  if (pathLower.startsWith("/owner-analytics")) {
    return null;
  }

  const handleOpen = () => {
    const active = getActiveUserEmail();
    if (active) setEmail((prev) => prev || active);
    setError("");
    setOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanMsg = message.trim();
    if (cleanMsg.length < 3) {
      setError("Please write a short suggestion or describe what you were looking for.");
      return;
    }

    setSending(true);
    setError("");
    try {
      await addDoc(collection(db, "userFeedback"), {
        category: String(category).slice(0, 60),
        message: cleanMsg.slice(0, 2000),
        email: String(email || "").trim().slice(0, 160),
        pagePath: String(location.pathname || "/").slice(0, 200),
        pageTitle: String(document?.title || "Scaffolders Education").slice(0, 180),
        createdAt: serverTimestamp(),
      });
      setMessage("");
      setOpen(false);
      setToast("Thank you! We received your suggestion and will work on it.");
      window.setTimeout(() => setToast(""), 5000);
    } catch (err) {
      setError("Could not submit right now. Please check your internet connection and try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <style>{`
        .se-fb-pill {
          position: fixed;
          left: 16px;
          bottom: 16px;
          z-index: 9989;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #ffffff;
          color: #1e293b;
          border: 1.5px solid #cbd5e1;
          border-radius: 999px;
          padding: 8px 14px;
          font-size: 13px;
          font-weight: 700;
          box-shadow: 0 8px 24px rgba(15, 23, 42, 0.14);
          cursor: pointer;
          font-family: system-ui, -apple-system, sans-serif;
        }
        .se-fb-pill:hover {
          border-color: #4f46e5;
          color: #3730a3;
        }
        .se-fb-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.56);
          backdrop-filter: blur(4px);
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .se-fb-card {
          width: 100%;
          max-width: 460px;
          background: #ffffff;
          border-radius: 18px;
          box-shadow: 0 24px 60px rgba(15, 23, 42, 0.28);
          padding: 24px;
          border: 1px solid #e2e8f0;
          font-family: system-ui, -apple-system, sans-serif;
          color: #0f172a;
        }
        .se-fb-title {
          margin: 0 0 6px;
          font-size: 20px;
          font-weight: 800;
          color: #0f172a;
        }
        .se-fb-sub {
          margin: 0 0 14px;
          font-size: 13.5px;
          color: #475569;
          line-height: 1.5;
        }
        .se-fb-label {
          display: block;
          font-size: 12px;
          font-weight: 700;
          color: #334155;
          margin-bottom: 4px;
        }
        .se-fb-input, .se-fb-select, .se-fb-textarea {
          width: 100%;
          box-sizing: border-box;
          padding: 10px 12px;
          border-radius: 10px;
          border: 1.5px solid #cbd5e1;
          font-size: 14px;
          margin-bottom: 12px;
          font-family: inherit;
        }
        .se-fb-textarea {
          resize: vertical;
          min-height: 92px;
        }
        .se-fb-error {
          background: #fef2f2;
          color: #b91c1c;
          border: 1px solid #fecaca;
          border-radius: 10px;
          padding: 8px 12px;
          font-size: 13px;
          margin-bottom: 10px;
        }
        .se-fb-actions {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
        }
        .se-fb-btn {
          background: linear-gradient(135deg, #4338ca, #2563eb);
          color: #ffffff;
          border: none;
          border-radius: 10px;
          padding: 10px 16px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
        }
        .se-fb-btn-sec {
          background: #f1f5f9;
          color: #334155;
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          padding: 10px 14px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }
        .se-fb-toast {
          position: fixed;
          left: 50%;
          bottom: 24px;
          transform: translateX(-50%);
          z-index: 10000;
          background: #065f46;
          color: #ffffff;
          padding: 11px 20px;
          border-radius: 999px;
          font-size: 13.5px;
          font-weight: 600;
          box-shadow: 0 10px 28px rgba(6, 95, 70, 0.35);
        }
        @media print {
          .se-fb-pill, .se-fb-backdrop, .se-fb-toast {
            display: none !important;
          }
        }
      `}</style>

      <button
        type="button"
        className="se-fb-pill"
        onClick={handleOpen}
        aria-label="Open suggestion and feedback form"
      >
        💡 Looking for something else? Suggestions
      </button>

      {open && (
        <div
          className="se-fb-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="se-fb-heading"
        >
          <div className="se-fb-card">
            <h2 id="se-fb-heading" className="se-fb-title">
              Looking for Something Else?
            </h2>
            <p className="se-fb-sub">
              Have a suggestion, missing topic, or tool idea? Tell us below — we
              review every note and work on adding what teachers and students need!
            </p>

            {error && <div className="se-fb-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <label className="se-fb-label" htmlFor="se-fb-cat">
                Feedback Type
              </label>
              <select
                id="se-fb-cat"
                className="se-fb-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <label className="se-fb-label" htmlFor="se-fb-msg">
                What are you looking for or what can we improve? *
              </label>
              <textarea
                id="se-fb-msg"
                className="se-fb-textarea"
                required
                placeholder="e.g. Please add Grade 7 Symmetry questions, Hindi medium export, or Science worksheets..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />

              <label className="se-fb-label" htmlFor="se-fb-email">
                Your Email (Optional — auto-filled if logged in)
              </label>
              <input
                id="se-fb-email"
                type="email"
                className="se-fb-input"
                placeholder="you@example.com (optional)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <div className="se-fb-actions">
                <button
                  type="button"
                  className="se-fb-btn-sec"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="se-fb-btn" disabled={sending}>
                  {sending ? "Sending..." : "Send Suggestion →"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <div className="se-fb-toast" role="status">{toast}</div>}
    </>
  );
}
