import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../firebase";

function getTodayUtcDate() {
  return new Date().toISOString().slice(0, 10);
}

function getOrCreateVisitorId() {
  try {
    let vid = window.localStorage.getItem("se_vid");
    if (!vid || vid.length < 8) {
      const rand =
        typeof window.crypto !== "undefined" && window.crypto.randomUUID
          ? window.crypto.randomUUID()
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
      vid = `v_${rand}`;
      window.localStorage.setItem("se_vid", vid);
    }
    return vid.slice(0, 72);
  } catch (e) {
    return `v_anon_${Date.now().toString(36)}`;
  }
}

export async function recordSiteVisit(pathname) {
  if (typeof window === "undefined" || process.env.NODE_ENV === "test") return;

  const cleanPath = String(pathname || "/").slice(0, 150);

  // Never log owner-private or internal upload visits as public analytics
  if (
    cleanPath.startsWith("/owner-analytics") ||
    cleanPath.startsWith("/admin-upload") ||
    cleanPath.startsWith("/test-login")
  ) {
    return;
  }

  // Send route view to Google Analytics / Firebase Measurement ID (G-4SW5ZKJGNE)
  try {
    if (typeof window.gtag === "function") {
      window.gtag("config", "G-4SW5ZKJGNE", {
        page_path: cleanPath,
      });
    }
  } catch (e) {
    // Ignore GA errors (e.g., ad blockers)
  }

  // Record 1 write-once daily unique visitor log in Firestore (zero PII)
  try {
    const today = getTodayUtcDate();
    const sessionKey = `se_vday_${today}`;
    if (window.sessionStorage && window.sessionStorage.getItem(sessionKey) === "1") {
      return;
    }

    const visitorId = getOrCreateVisitorId();
    const docId = `${today}_${visitorId}`;

    await setDoc(doc(db, "visitLogs", docId), {
      date: today,
      visitorId,
      firstPath: cleanPath,
      isLoggedIn: Boolean(auth && auth.currentUser),
      createdAt: serverTimestamp(),
    });

    if (window.sessionStorage) {
      window.sessionStorage.setItem(sessionKey, "1");
    }
  } catch (e) {
    // Fail silently (doc already created today or offline / blocked)
  }
}
