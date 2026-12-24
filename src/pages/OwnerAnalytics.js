import React, { useEffect, useState, useCallback } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
} from "firebase/auth";
import {
  collection,
  getDocs,
  getCountFromServer,
  query,
  orderBy,
  limit,
} from "firebase/firestore";
import { auth, db } from "../firebase";
import "./OwnerAnalytics.css";

export const ALLOWED_OWNER_EMAILS = [
  "sarikakjjain@gmail.com",
  "scaffolders.sj@gmail.com",
];

function isAuthorizedOwner(user) {
  if (!user || !user.email) return false;
  return ALLOWED_OWNER_EMAILS.includes(user.email.toLowerCase());
}

function summarizeLearnerProgress(prog) {
  if (!prog || typeof prog !== "object") return "Visited";
  const parts = [];
  if (prog.jeeMains) {
    parts.push(
      `JEE: ${prog.jeeMains.lastTitle || "Test"} (${prog.jeeMains.completedCbts || 0} CBT)`
    );
  }
  if (prog.neetPractice) {
    parts.push(
      `NEET: ${prog.neetPractice.lastTitle || "Test"} (${prog.neetPractice.completedDays || 0} done)`
    );
  }
  if (prog.englishStory) {
    parts.push(
      `English: ${prog.englishStory.completedStories || 0} stories, ${prog.englishStory.practiceSessions || 0} checks`
    );
  }
  if (prog.mathGames) {
    parts.push(
      `Math Lab: ${prog.mathGames.lastTopic || prog.mathGames.lastGame || "Played"} (${prog.mathGames.stars || 0}★)`
    );
  }
  return parts.length ? parts.join(" · ") : "Email registered";
}

function formatDate(val) {
  if (!val) return "—";
  try {
    if (typeof val.toDate === "function") {
      return val.toDate().toLocaleDateString();
    }
    if (val.seconds) {
      return new Date(val.seconds * 1000).toLocaleDateString();
    }
    return new Date(val).toLocaleDateString();
  } catch (e) {
    return "—";
  }
}

function downloadCsv(filename, rows) {
  const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = rows.map((r) => r.map(escape).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function OwnerAnalytics() {
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // Inline sign-in form state
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authErr, setAuthErr] = useState("");
  const [authErrCode, setAuthErrCode] = useState("");
  const [verifyMsg, setVerifyMsg] = useState("");
  const [resetMsg, setResetMsg] = useState("");
  const [busy, setBusy] = useState(false);

  // Metrics state (only fetched & populated when verified Owner Admin is authenticated)
  const [loadingStats, setLoadingStats] = useState(false);
  const [statsErr, setStatsErr] = useState("");
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user || null);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const loadOwnerMetrics = useCallback(async () => {
    if (!isAuthorizedOwner(currentUser) || !currentUser.emailVerified) return;
    setLoadingStats(true);
    setStatsErr("");
    try {
      const today = new Date().toISOString().slice(0, 10);

      // 1. Server-verified total registered user count
      const userCountSnap = await getCountFromServer(collection(db, "users"));
      const totalUsers = userCountSnap.data().count || 0;

      // 2. Registered user directory snapshot (latest 100)
      const usersSnap = await getDocs(
        query(collection(db, "users"), orderBy("createdAt", "desc"), limit(100))
      );
      const usersList = usersSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      let learnerProfiles = [];
      try {
        const learnerSnap = await getDocs(
          query(collection(db, "learnerProfiles"), orderBy("lastActiveAt", "desc"), limit(500))
        );
        learnerProfiles = (learnerSnap?.docs || []).map((d) => ({ id: d.id, ...d.data() }));
      } catch (e) {
        learnerProfiles = [];
      }
      const marketingOptInCount = learnerProfiles.filter((p) => Boolean(p.marketingConsent)).length;

      let feedbackList = [];
      try {
        const feedbackSnap = await getDocs(
          query(collection(db, "userFeedback"), orderBy("createdAt", "desc"), limit(200))
        );
        feedbackList = (feedbackSnap?.docs || []).map((d) => ({ id: d.id, ...d.data() }));
      } catch (e) {
        feedbackList = [];
      }

      // 3. Server-verified visitor session logs (last 1000 records)
      const visitsSnap = await getDocs(
        query(collection(db, "visitLogs"), orderBy("date", "desc"), limit(1000))
      );
      const visitRows = visitsSnap.docs.map((d) => d.data());

      const uniqueVisitorIds = new Set();
      const todayVisitorIds = new Set();
      const dailyCounts = {};
      const pageCounts = {};
      let loggedInVisits = 0;

      visitRows.forEach((row) => {
        if (row.visitorId) uniqueVisitorIds.add(row.visitorId);
        if (row.date === today && row.visitorId) {
          todayVisitorIds.add(row.visitorId);
        }
        if (row.date) {
          dailyCounts[row.date] = (dailyCounts[row.date] || 0) + 1;
        }
        if (row.firstPath) {
          pageCounts[row.firstPath] = (pageCounts[row.firstPath] || 0) + 1;
        }
        if (row.isLoggedIn) {
          loggedInVisits += 1;
        }
      });

      const recentDays = Object.entries(dailyCounts)
        .sort((a, b) => b[0].localeCompare(a[0]))
        .slice(0, 14);

      const topPages = Object.entries(pageCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

      setMetrics({
        totalUsers,
        usersList,
        learnerProfiles,
        feedbackList,
        marketingOptInCount,
        totalUniqueVisitors: uniqueVisitorIds.size,
        totalDailyVisits: visitRows.length,
        todayVisitors: todayVisitorIds.size,
        loggedInVisits,
        guestVisits: visitRows.length - loggedInVisits,
        recentDays,
        topPages,
      });
    } catch (err) {
      setStatsErr(
        err.message ||
          "Could not load metrics. Ensure Firestore security rules are deployed and your email is verified."
      );
    } finally {
      setLoadingStats(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (isAuthorizedOwner(currentUser) && currentUser.emailVerified) {
      loadOwnerMetrics();
    } else {
      setMetrics(null);
    }
  }, [currentUser, loadOwnerMetrics]);

  const formatAuthError = (err, fallback) => {
    const code = err?.code || "";
    const msg = String(err?.message || "");
    if (code === "auth/unauthorized-domain" || msg.includes("auth/unauthorized-domain")) {
      return {
        code: "auth/unauthorized-domain",
        text: "This domain is not yet authorized in Firebase Authentication. Add both scaffolderseducation.in and www.scaffolderseducation.in in Firebase Console → Authentication → Settings → Authorized domains.",
      };
    }
    if (code === "auth/popup-blocked" || msg.includes("auth/popup-blocked")) {
      return {
        code: "auth/popup-blocked",
        text: "Your browser blocked the Google sign-in popup. Please allow popups for this site and click Continue with Google again.",
      };
    }
    if (code === "auth/popup-closed-by-user") {
      return {
        code: "auth/popup-closed-by-user",
        text: "Google sign-in window was closed before completing login. Please try again.",
      };
    }
    if (code === "auth/invalid-credential" || code === "auth/wrong-password") {
      return {
        code,
        text: "Invalid email or password. If you haven't set a password, click \"Continue with Google\" above or use \"Forgot Password?\" below.",
      };
    }
    return { code, text: msg || fallback };
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthErr("");
    setAuthErrCode("");
    setResetMsg("");
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, emailInput.trim(), passwordInput);
      setPasswordInput("");
    } catch (err) {
      const formatted = formatAuthError(err, "Invalid email or password.");
      setAuthErrCode(formatted.code);
      setAuthErr(formatted.text);
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthErr("");
    setAuthErrCode("");
    setResetMsg("");
    setBusy(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      const formatted = formatAuthError(err, "Google sign-in failed.");
      setAuthErrCode(formatted.code);
      setAuthErr(formatted.text);
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    setAuthErr("");
    setAuthErrCode("");
    setResetMsg("");
    const cleanEmail = emailInput.trim();
    if (!cleanEmail) {
      setAuthErr("Please enter your Owner Email below first, then click Forgot Password?");
      return;
    }
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setResetMsg(
        `Password reset email sent to ${cleanEmail}. Check your inbox (or spam folder) and follow the latest link.`
      );
    } catch (err) {
      const formatted = formatAuthError(err, "Could not send password reset email.");
      setAuthErrCode(formatted.code);
      setAuthErr(formatted.text);
    } finally {
      setBusy(false);
    }
  };

  const handleSendVerify = async () => {
    if (!currentUser) return;
    setVerifyMsg("");
    setBusy(true);
    try {
      await sendEmailVerification(currentUser);
      setVerifyMsg(
        `Verification link sent to ${currentUser.email}. Click it in your inbox, then click "I've Verified — Refresh".`
      );
    } catch (err) {
      setAuthErr(err.message || "Could not send verification email.");
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshToken = async () => {
    if (!currentUser) return;
    setBusy(true);
    try {
      await currentUser.reload();
      await currentUser.getIdToken(true);
      setCurrentUser({ ...auth.currentUser });
    } catch (err) {
      setAuthErr(err.message || "Could not refresh authentication status.");
    } finally {
      setBusy(false);
    }
  };

  if (!authReady) {
    return (
      <div className="oa-root">
        <div className="oa-gate-card">Checking owner session...</div>
      </div>
    );
  }

  // Gate 1: Not signed in
  if (!currentUser) {
    return (
      <div className="oa-root">
        <div className="oa-gate-card">
          <span className="oa-badge">Private Owner Area</span>
          <h1 style={{ margin: "4px 0 8px", fontSize: "24px" }}>
            Owner Analytics Sign-In
          </h1>
          <p style={{ color: "#475569", fontSize: "14px", marginTop: 0 }}>
            Visitor and registered user numbers are restricted strictly to
            Scaffolders Education owners. <strong>No password is needed</strong> if
            you sign in with Google.
          </p>

          <button
            type="button"
            className="oa-btn"
            disabled={busy}
            onClick={handleGoogleSignIn}
            style={{ width: "100%", marginBottom: "12px" }}
          >
            {busy ? "Signing in..." : "Continue with Google (No Password Needed)"}
          </button>

          {authErr && (
            <div className="oa-err" role="alert" style={{ lineHeight: 1.5 }}>
              <div>{authErr}</div>
              {authErrCode === "auth/unauthorized-domain" && (
                <div style={{ marginTop: "6px" }}>
                  You can sign in immediately on{" "}
                  <a
                    href="https://eduai-5d594.web.app/owner-analytics"
                    style={{ color: "#1d4ed8", fontWeight: 700, textDecoration: "underline" }}
                  >
                    eduai-5d594.web.app/owner-analytics
                  </a>
                  .
                </div>
              )}
            </div>
          )}

          {resetMsg && <p className="oa-ok">{resetMsg}</p>}

          <div
            style={{
              textAlign: "center",
              fontSize: "12px",
              color: "#64748b",
              fontWeight: 700,
              margin: "12px 0",
            }}
          >
            — OR SIGN IN WITH EMAIL &amp; PASSWORD —
          </div>

          <form onSubmit={handleLogin}>
            <label htmlFor="oa-email" style={{ fontSize: "13px", fontWeight: 700 }}>
              Owner Email
            </label>
            <input
              id="oa-email"
              type="email"
              className="oa-input"
              placeholder="Enter authorized owner email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              required
            />
            <label htmlFor="oa-pass" style={{ fontSize: "13px", fontWeight: 700 }}>
              Password
            </label>
            <input
              id="oa-pass"
              type="password"
              className="oa-input"
              placeholder="Enter password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              required
            />
            <button type="submit" className="oa-btn-sec" disabled={busy} style={{ width: "100%" }}>
              {busy ? "Signing in..." : "Sign In with Email & Password"}
            </button>
          </form>

          <div style={{ textAlign: "center", marginTop: "10px" }}>
            <button
              type="button"
              disabled={busy}
              onClick={handleForgotPassword}
              style={{
                background: "none",
                border: "none",
                color: "#2563eb",
                fontSize: "13px",
                fontWeight: 700,
                textDecoration: "underline",
                cursor: "pointer",
                padding: "4px 6px",
              }}
            >
              Forgot Password?
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Gate 2: Logged in as someone other than the authorized owner emails
  if (!isAuthorizedOwner(currentUser)) {
    return (
      <div className="oa-root">
        <div className="oa-gate-card">
          <span className="oa-badge" style={{ background: "#fee2e2", color: "#991b1b" }}>
            Access Denied
          </span>
          <h1 style={{ margin: "4px 0 8px", fontSize: "23px" }}>
            Owner Access Only
          </h1>
          <p style={{ color: "#475569", fontSize: "14.5px", lineHeight: 1.6 }}>
            You are signed in as <strong>{currentUser.email}</strong>. Website
            visitor and user statistics are private and only visible to authorized
            platform owners.
          </p>
          <div style={{ display: "flex", gap: "10px", marginTop: "14px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="oa-btn"
              onClick={() => signOut(auth)}
            >
              Sign Out &amp; Switch Account
            </button>
            <a href="/" className="oa-btn-sec">
              Return to Website
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Gate 3: Authorized owner email, waiting on email verification (enforced by Firestore rules)
  if (!currentUser.emailVerified) {
    return (
      <div className="oa-root">
        <div className="oa-gate-card">
          <span className="oa-badge" style={{ background: "#fef3c7", color: "#92400e" }}>
            Verification Required
          </span>
          <h1 style={{ margin: "4px 0 8px", fontSize: "23px" }}>
            Verify Owner Email
          </h1>
          <p style={{ color: "#475569", fontSize: "14px", lineHeight: 1.6 }}>
            Signed in as <strong>{currentUser.email}</strong>. To enforce
            server-side Firestore security rules so nobody else can spoof an owner
            account, please verify your email inbox once.
          </p>
          {verifyMsg && <p className="oa-ok">{verifyMsg}</p>}
          {authErr && <p className="oa-err">{authErr}</p>}
          <div style={{ display: "flex", gap: "10px", marginTop: "14px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="oa-btn"
              disabled={busy}
              onClick={handleSendVerify}
            >
              Send Verification Email
            </button>
            <button
              type="button"
              className="oa-btn"
              disabled={busy}
              onClick={handleGoogleSignIn}
            >
              Verify Instantly via Google Sign-In
            </button>
            <button
              type="button"
              className="oa-btn-sec"
              disabled={busy}
              onClick={handleRefreshToken}
            >
              I've Verified — Refresh
            </button>
            <button
              type="button"
              className="oa-btn-sec"
              onClick={() => signOut(auth)}
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const maxDaily =
    metrics && metrics.recentDays.length
      ? Math.max(...metrics.recentDays.map((d) => d[1]), 1)
      : 1;

  return (
    <div className="oa-root">
      <div className="oa-wrap">
        <div className="oa-header">
          <div>
            <span className="oa-badge">Verified Owner · Private</span>
            <h1 style={{ margin: "2px 0 4px", fontSize: "28px" }}>
              Website Visitors &amp; Registered Users
            </h1>
            <p style={{ margin: 0, color: "#475569", fontSize: "14px" }}>
              Signed in as <strong>{currentUser.email}</strong> · Hidden from all other visitors and users
            </p>
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="oa-btn"
              disabled={loadingStats}
              onClick={loadOwnerMetrics}
            >
              {loadingStats ? "Refreshing..." : "Refresh Stats"}
            </button>
            <a
              href="https://analytics.google.com/"
              target="_blank"
              rel="noreferrer"
              className="oa-btn-sec"
            >
              Open GA4 (G-4SW5ZKJGNE) ↗
            </a>
            <button
              type="button"
              className="oa-btn-sec"
              onClick={() => signOut(auth)}
            >
              Sign Out
            </button>
          </div>
        </div>

        {statsErr && <div className="oa-card oa-err">{statsErr}</div>}

        {metrics && (
          <>
            <div className="oa-kpi-grid">
              <div className="oa-kpi">
                <div className="oa-kpi-label">Registered Users</div>
                <div className="oa-kpi-val">{metrics.totalUsers}</div>
                <div className="oa-kpi-sub">Total LMS accounts in Firestore</div>
              </div>
              <div className="oa-kpi">
                <div className="oa-kpi-label">Unique Visitors Recorded</div>
                <div className="oa-kpi-val">{metrics.totalUniqueVisitors}</div>
                <div className="oa-kpi-sub">
                  Across {metrics.totalDailyVisits} daily visits tracked
                </div>
              </div>
              <div className="oa-kpi">
                <div className="oa-kpi-label">Today's Visitors (UTC)</div>
                <div className="oa-kpi-val">{metrics.todayVisitors}</div>
                <div className="oa-kpi-sub">
                  {metrics.guestVisits} guest · {metrics.loggedInVisits} signed-in sessions
                </div>
              </div>
              <div className="oa-kpi">
                <div className="oa-kpi-label">Email-Only Study Users</div>
                <div className="oa-kpi-val">{metrics.learnerProfiles.length}</div>
                <div className="oa-kpi-sub">Collected emails saving progress</div>
              </div>
              <div className="oa-kpi">
                <div className="oa-kpi-label">Email Marketing Opt-Ins</div>
                <div className="oa-kpi-val">{metrics.marketingOptInCount}</div>
                <div className="oa-kpi-sub">Explicitly consented to updates</div>
              </div>
            </div>

            <div className="oa-grid-2">
              <div className="oa-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h2 style={{ marginTop: 0, fontSize: "18px" }}>
                    Daily Visitors (Last 14 Days)
                  </h2>
                  <button
                    type="button"
                    className="oa-btn-sec"
                    onClick={() =>
                      downloadCsv("scaffolders-daily-visitors.csv", [
                        ["Date", "Unique Daily Visits"],
                        ...metrics.recentDays,
                      ])
                    }
                  >
                    Export CSV
                  </button>
                </div>
                {metrics.recentDays.length ? (
                  metrics.recentDays.map(([dateStr, count]) => (
                    <div key={dateStr} className="oa-bar-row">
                      <span>{dateStr}</span>
                      <div className="oa-bar-track">
                        <div
                          className="oa-bar-fill"
                          style={{ width: `${Math.round((count / maxDaily) * 100)}%` }}
                        />
                      </div>
                      <strong>{count}</strong>
                    </div>
                  ))
                ) : (
                  <p style={{ color: "#64748b", fontSize: "14px" }}>
                    Daily visits will appear here as visitors browse the site.
                  </p>
                )}
              </div>

              <div className="oa-card">
                <h2 style={{ marginTop: 0, fontSize: "18px" }}>
                  Top Entry Pages / Tools
                </h2>
                {metrics.topPages.length ? (
                  metrics.topPages.map(([path, count]) => (
                    <div key={path} className="oa-bar-row">
                      <span style={{ width: "180px", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {path}
                      </span>
                      <div className="oa-bar-track">
                        <div
                          className="oa-bar-fill"
                          style={{
                            width: `${Math.round(
                              (count / Math.max(metrics.topPages[0][1], 1)) * 100
                            )}%`,
                            background: "#1d4ed8",
                          }}
                        />
                      </div>
                      <strong>{count}</strong>
                    </div>
                  ))
                ) : (
                  <p style={{ color: "#64748b", fontSize: "14px" }}>
                    No page entries recorded yet.
                  </p>
                )}
              </div>
            </div>

            <div className="oa-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "10px" }}>
                <h2 style={{ margin: 0, fontSize: "18px" }}>
                  Registered Users ({metrics.usersList.length} shown of {metrics.totalUsers})
                </h2>
                <button
                  type="button"
                  className="oa-btn-sec"
                  onClick={() =>
                    downloadCsv("scaffolders-registered-users.csv", [
                      ["Name", "Email", "Country", "Joined Date"],
                      ...metrics.usersList.map((u) => [
                        u.name || u.displayName || "",
                        u.email || "",
                        u.country || "",
                        formatDate(u.createdAt),
                      ]),
                    ])
                  }
                >
                  Export Users CSV
                </button>
              </div>
              <div className="oa-table-wrap">
                <table className="oa-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Country</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.usersList.length ? (
                      metrics.usersList.map((u) => (
                        <tr key={u.id}>
                          <td>{u.name || u.displayName || "—"}</td>
                          <td>{u.email || "—"}</td>
                          <td>{u.country || "—"}</td>
                          <td>{formatDate(u.createdAt)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} style={{ color: "#64748b" }}>
                          No registered users loaded.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="oa-card" style={{ marginTop: "20px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "10px",
                  marginBottom: "10px",
                }}
              >
                <h2 style={{ margin: 0, fontSize: "18px" }}>
                  Collected User Emails &amp; Saved Progress ({metrics.learnerProfiles.length})
                </h2>
                <button
                  type="button"
                  className="oa-btn-sec"
                  onClick={() =>
                    downloadCsv("scaffolders-collected-emails.csv", [
                      ["Name", "Email", "Role", "First Page", "Marketing Opt-In", "Progress Summary", "Last Active"],
                      ...metrics.learnerProfiles.map((p) => [
                        p.name || "",
                        p.email || "",
                        p.role || "Student",
                        p.firstSeenPath || "/",
                        p.marketingConsent ? "Yes" : "No",
                        summarizeLearnerProgress(p.progress),
                        formatDate(p.lastActiveAt),
                      ]),
                    ])
                  }
                >
                  Export Collected Emails CSV
                </button>
              </div>
              <div className="oa-table-wrap">
                <table className="oa-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>First Page</th>
                      <th>Marketing Opt-In</th>
                      <th>Progress Summary</th>
                      <th>Last Active</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.learnerProfiles.length ? (
                      metrics.learnerProfiles.map((p) => (
                        <tr key={p.id}>
                          <td>{p.name || "—"}</td>
                          <td>{p.email || "—"}</td>
                          <td>{p.role || "Student"}</td>
                          <td>{p.firstSeenPath || "/"}</td>
                          <td>{p.marketingConsent ? "Yes" : "No"}</td>
                          <td>{summarizeLearnerProgress(p.progress)}</td>
                          <td>{formatDate(p.lastActiveAt)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={7} style={{ color: "#64748b" }}>
                          No passwordless email study sessions recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="oa-card" style={{ marginTop: "20px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "10px",
                  marginBottom: "10px",
                }}
              >
                <h2 style={{ margin: 0, fontSize: "18px" }}>
                  Suggestions &amp; Feature Requests ({(metrics.feedbackList || []).length})
                </h2>
                <button
                  type="button"
                  className="oa-btn-sec"
                  onClick={() =>
                    downloadCsv("scaffolders-suggestions-feedback.csv", [
                      ["Category", "Message", "Email", "Tool / Page", "Submitted"],
                      ...(metrics.feedbackList || []).map((f) => [
                        f.category || "Suggestion",
                        f.message || "",
                        f.email || "",
                        f.pagePath || "/",
                        formatDate(f.createdAt),
                      ]),
                    ])
                  }
                >
                  Export Suggestions CSV
                </button>
              </div>
              <div className="oa-table-wrap">
                <table className="oa-table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Suggestion / Feedback</th>
                      <th>Tool / Page</th>
                      <th>Email</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(metrics.feedbackList || []).length ? (
                      metrics.feedbackList.map((f) => (
                        <tr key={f.id}>
                          <td><strong>{f.category || "Suggestion"}</strong></td>
                          <td style={{ maxWidth: "360px", whiteSpace: "normal" }}>{f.message || "—"}</td>
                          <td>{f.pagePath || "/"}</td>
                          <td>{f.email || "—"}</td>
                          <td>{formatDate(f.createdAt)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} style={{ color: "#64748b" }}>
                          No user suggestions submitted yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
