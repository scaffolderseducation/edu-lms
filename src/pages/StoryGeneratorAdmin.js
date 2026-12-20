import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  sendEmailVerification,
  signOut,
} from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "../firebase";
import {
  STUDIO_CATEGORIES,
  HISTORY_PERIODS,
  validateStoryPackage,
  splitStorySentences,
} from "../data/englishStoryStudio/storySchema";
import { SEED_STORIES } from "../data/englishStoryStudio/seedStories";
import {
  build500StoryManifest,
  generateStoryFromBrief,
  exportStoriesToCsv,
} from "../utils/storyGeneratorEngine";
import "./StoryGeneratorAdmin.css";

export const ALLOWED_STORY_ADMIN_EMAILS = [
  "sarikakjjain@gmail.com",
  "scaffolders.sj@gmail.com",
];

function isAuthorizedAdmin(user) {
  if (!user || !user.email) return false;
  return ALLOWED_STORY_ADMIN_EMAILS.includes(user.email.toLowerCase());
}

const API_BASE = process.env.REACT_APP_API_URL || "";

export default function StoryGeneratorAdmin() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [authMsg, setAuthMsg] = useState("");

  // Admin workspace state
  const [remoteStories, setRemoteStories] = useState([]);
  const [studentQueue, setStudentQueue] = useState([]);
  const [generatedDrafts, setGeneratedDrafts] = useState([]);
  const [statusBanner, setStatusBanner] = useState("");

  // Generator controls
  const [selectedCategory, setSelectedCategory] = useState("A");
  const [batchSize, setBatchSize] = useState(3);
  const [useBackendLlm, setUseBackendLlm] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Inline review editing
  const [editingStoryId, setEditingStoryId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editText, setEditText] = useState("");
  const [editPronWord, setEditPronWord] = useState("");
  const [editPronSyllables, setEditPronSyllables] = useState("");
  const [editPronTip, setEditPronTip] = useState("");

  const fullManifest = useMemo(() => build500StoryManifest(), []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u || null);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const authorized = isAuthorizedAdmin(user) && Boolean(user?.emailVerified);

  const loadWorkspaceData = async () => {
    try {
      const sSnap = await getDocs(collection(db, "stories"));
      const sList = [];
      sSnap.forEach((d) => sList.push({ id: d.id, ...d.data() }));
      setRemoteStories(sList);

      const qSnap = await getDocs(collection(db, "studentSubmissions"));
      const qList = [];
      qSnap.forEach((d) => qList.push({ id: d.id, ...d.data() }));
      setStudentQueue(qList);
    } catch (e) {
      setStatusBanner("Unable to load Firestore workspace collections right now.");
    }
  };

  useEffect(() => {
    if (authorized) {
      loadWorkspaceData();
    }
  }, [authorized]);

  const combinedLibrary = useMemo(() => {
    const map = new Map();
    SEED_STORIES.forEach((s) => map.set(s.id, s));
    remoteStories.forEach((s) => map.set(s.id, s));
    return Array.from(map.values());
  }, [remoteStories]);

  const coverageByCategory = useMemo(() => {
    return STUDIO_CATEGORIES.map((cat) => {
      const seedCount = SEED_STORIES.filter((s) => s.category === cat.code).length;
      const remotePub = remoteStories.filter(
        (s) => s.category === cat.code && s.status === "published"
      ).length;
      const remoteDraft = remoteStories.filter(
        (s) => s.category === cat.code && s.status !== "published"
      ).length;
      const localDraft = generatedDrafts.filter((s) => s.category === cat.code).length;
      const liveTotal = seedCount + remotePub;
      return {
        ...cat,
        liveTotal,
        pendingTotal: remoteDraft + localDraft,
        remaining: Math.max(0, cat.targetMin - liveTotal),
      };
    });
  }, [remoteStories, generatedDrafts]);

  const totalLive = coverageByCategory.reduce((acc, c) => acc + c.liveTotal, 0);
  const totalTarget = coverageByCategory.reduce((acc, c) => acc + c.targetMin, 0);
  const totalTokens = generatedDrafts.reduce(
    (acc, s) => acc + (s.generatorMeta?.estimatedTokens || 0),
    0
  );

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthMsg("");
    try {
      await signInWithEmailAndPassword(auth, loginEmail.trim(), loginPass);
    } catch (err) {
      setAuthMsg(err?.message || "Sign-in failed.");
    }
  };

  const logAuditAction = async (action, targetId, note) => {
    try {
      await addDoc(collection(db, "auditLog"), {
        action,
        targetId,
        note,
        actorEmail: user?.email || "unknown",
        createdAt: serverTimestamp(),
      });
    } catch (e) {
      // keep non-blocking
    }
  };

  const handleRunGeneration = async (dryRunCount = null) => {
    setIsGenerating(true);
    setStatusBanner("");
    const count = dryRunCount || Number(batchSize) || 3;
    const existingIds = new Set(combinedLibrary.map((s) => s.id));
    const existingTitles = new Set(
      [...combinedLibrary, ...generatedDrafts].map((s) =>
        String(s.title || "").toLowerCase().trim()
      )
    );

    const candidates = fullManifest.filter((m) => {
      if (!dryRunCount && selectedCategory !== "ALL" && m.category !== selectedCategory) {
        return false;
      }
      const cleanTitle = String(m.title || "").toLowerCase().trim();
      return !existingTitles.has(cleanTitle) && !existingIds.has(`gen-${m.slotId.toLowerCase()}`);
    });

    const slice = candidates.slice(0, count);
    const created = [];

    for (const brief of slice) {
      const { story, validation } = await generateStoryFromBrief(brief, {
        apiBase: useBackendLlm ? API_BASE : "",
        existingStories: [...combinedLibrary, ...generatedDrafts, ...created],
        useBackendLlm,
      });
      created.push({ ...story, validation });
    }

    setGeneratedDrafts((prev) => [...created, ...prev]);
    setIsGenerating(false);
    setStatusBanner(
      `Generated ${created.length} structured story draft(s). Inspect validation badges and complete Review Sign-Off before publishing.`
    );
    logAuditAction(
      dryRunCount ? "batch_dry_run" : "batch_generate",
      selectedCategory,
      `Generated ${created.length} candidates`
    );
  };

  const handleStartInlineEdit = (st) => {
    setEditingStoryId(st.id);
    setEditTitle(st.title || "");
    setEditText(st.text || (st.sentences || []).map((s) => s.text).join(" "));
    const firstPw = st.pronunciationWords?.[0];
    setEditPronWord(firstPw?.word || "");
    setEditPronSyllables(firstPw?.syllables?.join("-") || "");
    setEditPronTip(firstPw?.tip || "");
  };

  const handleSaveInlineEdit = (storyId) => {
    setGeneratedDrafts((prev) =>
      prev.map((st) => {
        if (st.id !== storyId) return st;
        const sentences = splitStorySentences(editText);
        const updatedPron = [...(st.pronunciationWords || [])];
        if (editPronWord.trim()) {
          const entry = {
            word: editPronWord.trim(),
            syllables: editPronSyllables
              .split("-")
              .map((p) => p.trim())
              .filter(Boolean),
            stress: editPronWord.trim().toUpperCase(),
            soundBreakdown: `${editPronSyllables || editPronWord} (edited by reviewer)`,
            tip: editPronTip || "Listen slowly and speak steadily.",
          };
          const idx = updatedPron.findIndex(
            (x) => x.word.toLowerCase() === entry.word.toLowerCase()
          );
          if (idx >= 0) updatedPron[idx] = entry;
          else updatedPron.unshift(entry);
        }
        const updated = {
          ...st,
          title: editTitle.trim(),
          text: editText.trim(),
          sentences,
          pronunciationWords: updatedPron,
        };
        updated.validation = validateStoryPackage(updated, combinedLibrary);
        return updated;
      })
    );
    setEditingStoryId(null);
    setStatusBanner("Updated draft and re-ran validation checks.");
  };

  const handleToggleSecondReview = (storyId) => {
    setGeneratedDrafts((prev) =>
      prev.map((st) =>
        st.id === storyId ? { ...st, factReviewed: !st.factReviewed } : st
      )
    );
  };

  const handlePublishDraft = async (st) => {
    const catMeta = STUDIO_CATEGORIES.find((c) => c.code === st.category);
    if (catMeta?.secondReviewRequired && !st.factReviewed) {
      setStatusBanner(
        `Category ${st.category} (${catMeta.name}) requires Second Reviewer Fact/Cultural Sign-Off before publishing.`
      );
      return;
    }
    const validation = st.validation || validateStoryPackage(st, combinedLibrary);
    if (!validation.passed) {
      setStatusBanner(`Cannot publish yet: ${validation.errors.join(" ")}`);
      return;
    }

    const toSave = {
      ...st,
      status: "published",
      publishedBy: user.email,
      publishedAt: serverTimestamp(),
    };
    delete toSave.validation;

    try {
      await setDoc(doc(db, "stories", st.id), toSave, { merge: true });
      setGeneratedDrafts((prev) => prev.filter((x) => x.id !== st.id));
      await logAuditAction("publish_story", st.id, st.title);
      await loadWorkspaceData();
      setStatusBanner(`Published "${st.title}" live to Student Story Studio!`);
    } catch (e) {
      setStatusBanner(`Publish failed: ${e?.message || "Check Firestore permissions."}`);
    }
  };

  const handleModerateStudentSubmission = async (sub, nextStatus) => {
    try {
      await updateDoc(doc(db, "studentSubmissions", sub.id), {
        status: nextStatus,
        moderatedBy: user.email,
        moderatedAt: serverTimestamp(),
      });
      await logAuditAction(`student_${nextStatus}`, sub.id, sub.title);
      await loadWorkspaceData();
      setStatusBanner(`Student story "${sub.title}" marked as ${nextStatus}.`);
    } catch (e) {
      setStatusBanner(`Moderation update failed: ${e?.message || "Error"}`);
    }
  };

  const handleExport = (kind) => {
    const dataset = [...combinedLibrary, ...generatedDrafts];
    if (kind === "csv") {
      const csv = exportStoriesToCsv(dataset);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "scaffolders-story-studio-catalog.csv";
      a.click();
      URL.revokeObjectURL(url);
    } else {
      const blob = new Blob([JSON.stringify(dataset, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "scaffolders-story-studio-catalog.json";
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  if (!authReady) {
    return <div className="sga-page">Checking owner verification...</div>;
  }

  if (!user) {
    return (
      <div className="sga-page">
        <div className="sga-auth-box">
          <h2>Teacher &amp; Owner Story Generator</h2>
          <p style={{ color: "#475569", fontSize: "0.9rem" }}>
            Restricted to verified Scaffolders Education teachers/owners.
          </p>
          <form onSubmit={handleLogin} style={{ display: "grid", gap: "10px" }}>
            <input
              type="email"
              required
              placeholder="Owner/Teacher email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              style={{ padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
            <input
              type="password"
              required
              placeholder="Password"
              value={loginPass}
              onChange={(e) => setLoginPass(e.target.value)}
              style={{ padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
            {authMsg && <div style={{ color: "#b91c1c", fontSize: "0.85rem" }}>{authMsg}</div>}
            <button type="submit" className="sga-btn sga-btn-primary">
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!isAuthorizedAdmin(user)) {
    return (
      <div className="sga-page">
        <div className="sga-auth-box">
          <h2>Access Restricted</h2>
          <p>
            Signed in as <strong>{user.email}</strong>, which is not authorized for editorial batch
            publishing.
          </p>
          <button type="button" className="sga-btn sga-btn-neutral" onClick={() => signOut(auth)}>
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  if (!user.emailVerified) {
    return (
      <div className="sga-page">
        <div className="sga-auth-box">
          <h2>Verify Owner Email</h2>
          <p>Please verify {user.email} before managing story generation and student moderation.</p>
          <div className="sga-actions">
            <button
              type="button"
              className="sga-btn sga-btn-primary"
              onClick={() => sendEmailVerification(user)}
            >
              Send Verification Email
            </button>
            <button
              type="button"
              className="sga-btn sga-btn-neutral"
              onClick={() => signOut(auth)}
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="sga-page">
      <div className="sga-container">
        <header className="sga-header">
          <div>
            <h1>Story Generator &amp; Editorial Control Studio</h1>
            <p>
              Owner: <strong>{user.email}</strong> · Pre-planned 500-Story Curriculum Manifest &amp;
              Review Queue
            </p>
          </div>
          <div className="sga-actions">
            <Link
              to="/student/english-story-studio"
              className="sga-btn sga-btn-amber"
              style={{ textDecoration: "none" }}
            >
              Open Student Studio →
            </Link>
            <button type="button" className="sga-btn sga-btn-neutral" onClick={() => signOut(auth)}>
              Sign Out
            </button>
          </div>
        </header>

        {statusBanner && (
          <div className="sga-card" style={{ background: "#eff6ff", borderColor: "#93c5fd" }}>
            <strong>Status:</strong> {statusBanner}
          </div>
        )}

        {/* SUMMARY METRICS */}
        <div className="sga-grid">
          <div className="sga-metric">
            <strong>
              {totalLive} / {totalTarget}
            </strong>
            <span>Live Published vs 500-Story Roadmap Target</span>
          </div>
          <div className="sga-metric">
            <strong>{generatedDrafts.length}</strong>
            <span>Generated Drafts Awaiting Review</span>
          </div>
          <div className="sga-metric">
            <strong>{studentQueue.filter((q) => q.status === "submitted").length}</strong>
            <span>Student Story Corner Pending Review</span>
          </div>
          <div className="sga-metric">
            <strong>{totalTokens}</strong>
            <span>Batch Estimated Tokens ({fullManifest.length} Manifest Slots Ready)</span>
          </div>
        </div>

        {/* 1. BATCH GENERATOR CONTROLS */}
        <section className="sga-card">
          <h2 style={{ marginTop: 0 }}>Batch Story Generator &amp; Dry-Run Pipeline</h2>
          <p style={{ color: "#475569", fontSize: "0.9rem" }}>
            Runs against the structured 500-story manifest (Categories A–K + Indian History periods).
            Every candidate generates 1 Cover + 3 Scene SVGs, readability scoring, vocabulary, 5
            questions, and pronunciation entries before automated Quality Gate checks.
          </p>

          <div className="sga-actions" style={{ marginBottom: "14px" }}>
            <label>
              Target Category:{" "}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{ padding: "8px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
              >
                <option value="ALL">All Categories (Mixed)</option>
                {STUDIO_CATEGORIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code}: {c.name} (Target {c.targetMin})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Batch Count:{" "}
              <select
                value={batchSize}
                onChange={(e) => setBatchSize(Number(e.target.value))}
                style={{ padding: "8px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
              >
                <option value={3}>3 Stories</option>
                <option value={5}>5 Stories</option>
                <option value={10}>10 Stories</option>
                <option value={25}>25 Stories</option>
              </select>
            </label>

            <label style={{ fontSize: "0.86rem" }}>
              <input
                type="checkbox"
                checked={useBackendLlm}
                onChange={(e) => setUseBackendLlm(e.target.checked)}
              />{" "}
              Use Backend LLM Endpoint when available
            </label>
          </div>

          <div className="sga-actions">
            <button
              type="button"
              className="sga-btn sga-btn-amber"
              disabled={isGenerating}
              onClick={() => handleRunGeneration(3)}
            >
              {isGenerating ? "Generating..." : "Run Dry-Run (3 Sample Stories)"}
            </button>
            <button
              type="button"
              className="sga-btn sga-btn-primary"
              disabled={isGenerating}
              onClick={() => handleRunGeneration(null)}
            >
              Generate Selected Batch
            </button>
            <button
              type="button"
              className="sga-btn sga-btn-neutral"
              onClick={() => handleExport("csv")}
            >
              Export Catalog CSV
            </button>
            <button
              type="button"
              className="sga-btn sga-btn-neutral"
              onClick={() => handleExport("json")}
            >
              Export Catalog JSON
            </button>
          </div>
        </section>

        {/* 2. COVERAGE MATRIX */}
        <section className="sga-card">
          <h2 style={{ marginTop: 0 }}>Curriculum Coverage vs 500-Story Target</h2>
          <div className="sga-table-wrap">
            <table className="sga-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Category</th>
                  <th>Target</th>
                  <th>Published Live</th>
                  <th>In Draft Queue</th>
                  <th>Remaining to Target</th>
                  <th>Second Review Gate</th>
                </tr>
              </thead>
              <tbody>
                {coverageByCategory.map((row) => (
                  <tr key={row.code}>
                    <td>
                      <strong>{row.code}</strong>
                    </td>
                    <td>{row.name}</td>
                    <td>{row.targetMin}</td>
                    <td>{row.liveTotal}</td>
                    <td>{row.pendingTotal}</td>
                    <td>{row.remaining}</td>
                    <td>{row.secondReviewRequired ? "Mandatory Sign-off" : "Standard"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ fontSize: "0.82rem", color: "#64748b", marginBottom: 0 }}>
            Indian History (K = 100 target) period quotas:{" "}
            {HISTORY_PERIODS.map((p) => `${p.label}: ${p.targetMin}`).join(" · ")}
          </p>
        </section>

        {/* 3. HUMAN REVIEW QUEUE */}
        <section className="sga-card">
          <h2 style={{ marginTop: 0 }}>
            Editorial Review &amp; Quality Verification Queue ({generatedDrafts.length})
          </h2>
          {generatedDrafts.length === 0 ? (
            <p style={{ color: "#475569" }}>
              Run a Dry-Run or Category Batch above to review candidate stories, inspect the 4 SVG
              scene attachments, edit pronunciation rules, and publish live to Firestore.
            </p>
          ) : (
            generatedDrafts.map((st) => {
              const v = st.validation || validateStoryPackage(st, combinedLibrary);
              const needsSecond = STUDIO_CATEGORIES.find((c) => c.code === st.category)?.secondReviewRequired;
              const isEditing = editingStoryId === st.id;
              return (
                <div key={st.id} className="sga-review-item">
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                    <div>
                      <strong>{st.title}</strong>{" "}
                      <span className="sga-badge warn">
                        Cat {st.category} · Ages {st.ageGroup} · L{st.level}
                      </span>{" "}
                      <span className={`sga-badge ${v.passed ? "pass" : "fail"}`}>
                        {v.passed ? "Auto Checks Passed (4 SVGs, 5 Qs)" : "Needs Fix"}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#475569" }}>
                      Words: {st.wordCount} · Avg Sent: {st.readability?.avgSentenceWords} · Provider:{" "}
                      {st.generatorMeta?.provider}
                    </div>
                  </div>

                  {!v.passed && (
                    <div style={{ color: "#b91c1c", fontSize: "0.84rem", marginTop: "6px" }}>
                      Errors: {v.errors.join(" | ")}
                    </div>
                  )}

                  {isEditing ? (
                    <div style={{ display: "grid", gap: "8px", marginTop: "10px" }}>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        style={{ padding: "8px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                      />
                      <textarea
                        rows={4}
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        style={{ padding: "8px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                      />
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <input
                          type="text"
                          placeholder="Word to customize"
                          value={editPronWord}
                          onChange={(e) => setEditPronWord(e.target.value)}
                          style={{ padding: "6px" }}
                        />
                        <input
                          type="text"
                          placeholder="Syllables (e.g. beau-ti-ful)"
                          value={editPronSyllables}
                          onChange={(e) => setEditPronSyllables(e.target.value)}
                          style={{ padding: "6px" }}
                        />
                        <input
                          type="text"
                          placeholder="Pronunciation coach tip"
                          value={editPronTip}
                          onChange={(e) => setEditPronTip(e.target.value)}
                          style={{ flex: 1, padding: "6px" }}
                        />
                      </div>
                      <div className="sga-actions">
                        <button
                          type="button"
                          className="sga-btn sga-btn-primary"
                          onClick={() => handleSaveInlineEdit(st.id)}
                        >
                          Save Edits &amp; Re-Validate
                        </button>
                        <button
                          type="button"
                          className="sga-btn sga-btn-neutral"
                          onClick={() => setEditingStoryId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p style={{ fontSize: "0.86rem", color: "#334155", margin: "8px 0" }}>
                      {st.text}
                    </p>
                  )}

                  <div className="sga-actions" style={{ marginTop: "8px" }}>
                    {needsSecond && (
                      <label style={{ fontSize: "0.84rem", fontWeight: 600 }}>
                        <input
                          type="checkbox"
                          checked={Boolean(st.factReviewed)}
                          onChange={() => handleToggleSecondReview(st.id)}
                        />{" "}
                        Second Reviewer Verified (Fact / Cultural Sign-off)
                      </label>
                    )}
                    <button
                      type="button"
                      className="sga-btn sga-btn-neutral"
                      onClick={() => handleStartInlineEdit(st)}
                    >
                      Edit Story &amp; Pronunciation
                    </button>
                    <button
                      type="button"
                      className="sga-btn sga-btn-emerald"
                      onClick={() => handlePublishDraft(st)}
                    >
                      Approve &amp; Publish Live
                    </button>
                    <button
                      type="button"
                      className="sga-btn sga-btn-danger"
                      onClick={() => {
                        setGeneratedDrafts((prev) => prev.filter((x) => x.id !== st.id));
                        logAuditAction("reject_draft", st.id, st.title);
                      }}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </section>

        {/* 4. STUDENT SUBMISSION MODERATION QUEUE */}
        <section className="sga-card">
          <h2 style={{ marginTop: 0 }}>Student Story Corner Moderation Queue ({studentQueue.length})</h2>
          {studentQueue.length === 0 ? (
            <p style={{ color: "#475569" }}>No child story submissions waiting for review.</p>
          ) : (
            studentQueue.map((sub) => (
              <div key={sub.id} className="sga-review-item">
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                  <strong>{sub.title}</strong>
                  <span className="sga-badge warn">
                    Status: {sub.status} · Parent Consent:{" "}
                    {sub.parentConsentConfirmed ? "Confirmed" : "Missing"}
                  </span>
                </div>
                <p style={{ fontSize: "0.84rem", color: "#334155", margin: "6px 0" }}>
                  Author Alias: {sub.authorAlias} · {sub.text}
                </p>
                <div className="sga-actions">
                  <button
                    type="button"
                    className="sga-btn sga-btn-emerald"
                    onClick={() => handleModerateStudentSubmission(sub, "approved")}
                  >
                    Approve to Library
                  </button>
                  <button
                    type="button"
                    className="sga-btn sga-btn-amber"
                    onClick={() => handleModerateStudentSubmission(sub, "changes_requested")}
                  >
                    Request Changes
                  </button>
                  <button
                    type="button"
                    className="sga-btn sga-btn-danger"
                    onClick={() => handleModerateStudentSubmission(sub, "rejected")}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
