/**
 * PASSWORDLESS EMAIL STUDY SESSION & PROGRESS SYNC
 * - Allows students, parents, and teachers to access & save progress using just an email (no password).
 * - Preserves strict privacy: `learnerProfiles` in Firestore allows write-only self updates and
 *   restricts all reads (`get`/`list`) exclusively to verified Owner Admins.
 * - Never elevates a passwordless email into owner/admin privileges.
 */

import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../firebase";

const LS_LEARNER_KEY = "se_learner_session_v1";
const SS_DISMISS_KEY = "se_email_prompt_dismissed_v1";

export function isValidEmailFormat(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || "").trim());
}

function getOrCreateLearnerToken() {
  try {
    const existing = getLearnerSession();
    if (existing?.learnerToken && existing.learnerToken.length >= 12) {
      return existing.learnerToken;
    }
    const rand =
      typeof window !== "undefined" &&
      window.crypto &&
      window.crypto.randomUUID
        ? window.crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 14)}`;
    return `lt_${rand}`.slice(0, 72);
  } catch (e) {
    return `lt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function getLearnerSession() {
  try {
    const raw = window.localStorage.getItem(LS_LEARNER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.email ? parsed : null;
  } catch (e) {
    return null;
  }
}

/**
 * Returns the currently active signed-in email from Firebase Auth or passwordless learner session.
 */
export function getActiveUserEmail() {
  try {
    if (auth?.currentUser?.email) return String(auth.currentUser.email).trim();
    const learner = getLearnerSession();
    if (learner?.email) return String(learner.email).trim();
    return "";
  } catch (e) {
    return "";
  }
}

export function clearLearnerSession() {
  try {
    window.localStorage.removeItem(LS_LEARNER_KEY);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("se-learner-changed"));
    }
  } catch (e) {
    // ignore
  }
}

export function isEmailPromptDismissed() {
  try {
    return window.sessionStorage.getItem(SS_DISMISS_KEY) === "1";
  } catch (e) {
    return false;
  }
}

export function dismissEmailPromptForSession() {
  try {
    window.sessionStorage.setItem(SS_DISMISS_KEY, "1");
  } catch (e) {
    // ignore
  }
}

/**
 * Prompts the optional passwordless email modal ONLY when a user starts a
 * module or service (never on initial website load).
 * - If the user already has a saved learner email, is signed in with Firebase,
 *   or skipped earlier this session, `onContinue` runs immediately.
 * - Otherwise, opens the optional email modal and calls `onContinue` whether
 *   the user saves their email OR clicks "Skip & Start Without Email".
 */
export function promptOptionalEmailBeforeStart(
  serviceName,
  onContinue,
  { forceInTest = false } = {}
) {
  const run = typeof onContinue === "function" ? onContinue : () => {};
  if (typeof window === "undefined") {
    run();
    return;
  }
  if (process.env.NODE_ENV === "test" && !forceInTest) {
    run();
    return;
  }
  if (auth?.currentUser || getLearnerSession() || isEmailPromptDismissed()) {
    run();
    return;
  }

  window.dispatchEvent(
    new CustomEvent("se-open-email-modal", {
      detail: {
        serviceName: String(serviceName || "this module").slice(0, 80),
        optional: true,
        onContinue: run,
      },
    })
  );
}

export async function startPasswordlessEmailSession({
  email,
  name = "",
  role = "Student",
  marketingConsent = false,
  currentPath = "/",
}) {
  const cleanEmail = String(email || "").trim();
  if (!isValidEmailFormat(cleanEmail)) {
    throw new Error("Please enter a valid email address.");
  }

  const prev = getLearnerSession();
  const learnerToken = getOrCreateLearnerToken();
  const cleanName = String(name || "").trim().slice(0, 60);
  const cleanRole = ["Student", "Parent", "Teacher"].includes(role) ? role : "Student";
  const cleanPath = String(currentPath || "/").slice(0, 150);

  const sessionObj = {
    learnerToken,
    email: cleanEmail,
    normalizedEmail: cleanEmail.toLowerCase(),
    name: cleanName || prev?.name || cleanEmail.split("@")[0],
    role: cleanRole,
    marketingConsent: Boolean(marketingConsent),
    firstSeenPath: prev?.firstSeenPath || cleanPath,
    savedAt: new Date().toISOString(),
    progress: prev?.progress || {},
  };

  try {
    window.localStorage.setItem(LS_LEARNER_KEY, JSON.stringify(sessionObj));
    window.dispatchEvent(new Event("se-learner-changed"));
  } catch (e) {
    // ignore storage errors
  }

  try {
    await setDoc(
      doc(db, "learnerProfiles", learnerToken),
      {
        learnerToken,
        email: sessionObj.email,
        normalizedEmail: sessionObj.normalizedEmail,
        name: sessionObj.name,
        role: sessionObj.role,
        marketingConsent: sessionObj.marketingConsent,
        firstSeenPath: sessionObj.firstSeenPath,
        lastPath: cleanPath,
        firebaseUid: auth?.currentUser?.uid || "",
        progress: sessionObj.progress,
        lastActiveAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (e) {
    // Keep local session working seamlessly if offline / blocked
  }

  return sessionObj;
}

export async function recordLearnerProgress(moduleKey, summaryObj) {
  if (!moduleKey) return;
  const session = getLearnerSession();
  const cleanKey = String(moduleKey).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40);
  if (!cleanKey || !session) return;

  const updatedProgress = {
    ...(session.progress || {}),
    [cleanKey]: {
      ...summaryObj,
      updatedAt: new Date().toISOString(),
    },
  };

  const nextSession = { ...session, progress: updatedProgress };
  try {
    window.localStorage.setItem(LS_LEARNER_KEY, JSON.stringify(nextSession));
  } catch (e) {
    // ignore
  }

  if (typeof window !== "undefined" && process.env.NODE_ENV === "test") return;

  try {
    await setDoc(
      doc(db, "learnerProfiles", session.learnerToken),
      {
        learnerToken: session.learnerToken,
        email: session.email,
        normalizedEmail: session.normalizedEmail,
        name: session.name,
        role: session.role,
        marketingConsent: Boolean(session.marketingConsent),
        firstSeenPath: session.firstSeenPath || "/",
        progress: updatedProgress,
        lastActiveAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (e) {
    // non-blocking
  }
}
