// src/Login.js

import React, { useState } from "react";
import {
  startPasswordlessEmailSession,
  isValidEmailFormat,
} from "../utils/learnerSession";
import { useNavigate, Link } from "react-router-dom";

import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";

import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

import logo from "../assets/scaffolders-logo.png";

function Login() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  // ==============================
  // LOGIN FUNCTION
  // ==============================

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!email || !password) {
      alert("Please fill all fields");
      return;
    }

    try {

      setLoading(true);

      const userCredential =
        await signInWithEmailAndPassword(
          auth,
          email,
          password
        );

      const user = userCredential.user;
        let userData = { uid: user.uid, email: user.email, name: user.displayName || "" };
        try {
          let userDocSnap = await getDoc(doc(db, "users", user.uid));
          if (!userDocSnap.exists() && user.email) {
            userDocSnap = await getDoc(doc(db, "users", user.email));
          }
          if (userDocSnap.exists()) {
            const docData = userDocSnap.data();
            userData = {
              ...userData,
              ...docData,
              name: docData.name || docData.displayName || docData.fullName || user.displayName || "",
            };
          }
        } catch (e) {
          console.error("Could not fetch user doc", e);
        }

        if (!userData.name && user.email) {
          if (user.email.toLowerCase().includes("sarika")) {
            userData.name = "Sarika Jain";
          } else {
            const local = user.email.split("@")[0].replace(/[0-9]/g, "");
            const parts = local.split(/[._-]+/).filter(Boolean);
            userData.name = parts.length > 0
              ? parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(" ")
              : user.email.split("@")[0];
          }
        }
        if (!userData.country) {
          userData.country = "India";
        }
        localStorage.setItem("user", JSON.stringify(userData));
        
        alert("Login Successful ✅");

      navigate("/dashboard");

    } catch (error) {

      console.error(error);

      alert(error.message);

    } finally {

      setLoading(false);
    }
  };

  // ==============================
  // FORGOT PASSWORD
  // ==============================

  const [resetLoading, setResetLoading] = useState(false);

  const handleForgotPassword = async () => {
    if (!email) {
      alert("Please enter your email address in the field above first.");
      return;
    }

    if (resetLoading) return;

    try {
      setResetLoading(true);
      await sendPasswordResetEmail(auth, email);

      alert(
        "Password reset email sent successfully ✅\n\nImportant:\n1. Please check your latest email (inbox or spam folder).\n2. If multiple emails arrived, click ONLY the link from the most recent email (older links expire automatically).\n3. Click the link once and enter your new password."
      );
    } catch (error) {
      console.error("Forgot Password Error:", error);
      alert(error.message);
    } finally {
      // Cooldown to prevent multiple simultaneous clicks that invalidate links
      setTimeout(() => setResetLoading(false), 5000);
    }
  };

  return (

    <div style={styles.container}>

      <div style={styles.card}>

        <img
          src={logo}
          alt="Scaffolders Logo"
          style={styles.logo}
        />

        <h1 style={styles.title}>
          Scaffolders Education
        </h1>

        <p style={styles.subtitle}>
          Enter just your email to start &amp; save progress (no password needed), or use your password account
        </p>

        <QuickStudyEmailForm onSuccess={() => navigate("/students")} />

        <div style={{ margin: "14px 0 8px", textAlign: "center", fontSize: "12px", color: "#64748b", fontWeight: 600 }}>
          — OR SIGN IN WITH PASSWORD ACCOUNT —
        </div>

        <form
          onSubmit={handleSubmit}
          style={styles.form}
        >

          <input
            type="email"
            placeholder="Your Email Address"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            style={styles.input}
          />

          <input
            type="password"
            placeholder="Your Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            style={styles.input}
          />

          <button
            type="submit"
            style={styles.button}
          >
            {loading
              ? "Please wait..."
              : "Login"}
          </button>

          <p
            style={styles.forgotPassword}
            onClick={handleForgotPassword}
          >
            {resetLoading ? "Sending reset email..." : "Forgot Password?"}
          </p>

          <p style={styles.signupText}>
            Don’t have an account?{" "}
            <Link to="/signup">
              Create Account
            </Link>
          </p>

        </form>

      </div>

    </div>
  );
}

const styles = {

  container: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background:
      "linear-gradient(to bottom, #e3f2fd, #bbdefb)",
    fontFamily:
      "'Source Serif Pro', serif",
  },

  card: {
    backgroundColor: "#ffffff",
    padding: "40px",
    borderRadius: "15px",
    boxShadow:
      "0 8px 20px rgba(0,0,0,0.15)",
    textAlign: "center",
    width: "380px",
  },

  logo: {
    width: "160px",
    marginBottom: "15px",
  },

  title: {
    fontSize: "26px",
    color: "#1565c0",
    fontWeight: "700",
    marginBottom: "10px",
  },

  subtitle: {
    fontSize: "16px",
    color: "#333",
    marginBottom: "25px",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },

  input: {
    width: "80%",
    padding: "10px 15px",
    marginBottom: "15px",
    border: "1px solid #90caf9",
    borderRadius: "8px",
    fontSize: "15px",
  },

  button: {
    backgroundColor: "#1565c0",
    color: "#fff",
    border: "none",
    padding: "10px 25px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "600",
  },

  forgotPassword: {
    marginTop: "15px",
    color: "#1565c0",
    cursor: "pointer",
    textDecoration: "underline",
    fontSize: "14px",
  },

  signupText: {
    marginTop: "20px",
    fontSize: "14px",
  },
};

function QuickStudyEmailForm({ onSuccess }) {
  const [quickEmail, setQuickEmail] = useState("");
  const [quickName, setQuickName] = useState("");
  const [quickRole, setQuickRole] = useState("Student");
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const handleQuickLogin = async (e) => {
    e.preventDefault();
    setMsg("");
    if (!isValidEmailFormat(quickEmail)) {
      setMsg("Please enter a valid email address.");
      return;
    }
    setSaving(true);
    try {
      await startPasswordlessEmailSession({
        email: quickEmail,
        name: quickName,
        role: quickRole,
        marketingConsent,
        currentPath: "/login",
      });
      if (typeof onSuccess === "function") onSuccess();
    } catch (err) {
      setMsg(err?.message || "Could not start session.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleQuickLogin}
      style={{
        background: "#eff6ff",
        border: "1px solid #bfdbfe",
        borderRadius: "12px",
        padding: "14px",
        marginBottom: "8px",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        textAlign: "left",
      }}
    >
      <div style={{ fontSize: "13px", fontWeight: 700, color: "#1e3a8a" }}>
        Quick Study Login (Email Only · No Password)
      </div>
      <input
        type="email"
        aria-label="Quick Study Email"
        placeholder="Enter email to save progress"
        value={quickEmail}
        onChange={(e) => setQuickEmail(e.target.value)}
        required
        style={{ ...styles.input, width: "100%", boxSizing: "border-box", marginBottom: 0 }}
      />
      <div style={{ display: "flex", gap: "8px" }}>
        <input
          type="text"
          aria-label="Quick Study Name"
          placeholder="First name (optional)"
          value={quickName}
          onChange={(e) => setQuickName(e.target.value)}
          style={{ ...styles.input, width: "100%", boxSizing: "border-box", marginBottom: 0 }}
        />
        <select
          aria-label="Quick Study Role"
          value={quickRole}
          onChange={(e) => setQuickRole(e.target.value)}
          style={{ ...styles.input, width: "130px", marginBottom: 0 }}
        >
          <option value="Student">Student</option>
          <option value="Parent">Parent</option>
          <option value="Teacher">Teacher</option>
        </select>
      </div>
      <label style={{ display: "flex", gap: "6px", fontSize: "11px", color: "#334155", alignItems: "flex-start" }}>
        <input
          type="checkbox"
          checked={marketingConsent}
          onChange={(e) => setMarketingConsent(e.target.checked)}
        />
        <span>Optional: Receive free worksheets &amp; exam practice updates</span>
      </label>
      {msg && <div style={{ color: "#b91c1c", fontSize: "12px" }}>{msg}</div>}
      <button
        type="submit"
        disabled={saving}
        style={{ ...styles.button, width: "100%", fontSize: "14px", padding: "10px 14px" }}
      >
        {saving ? "Saving..." : "Start & Save Progress (No Password) →"}
      </button>
    </form>
  );
}

export default Login;