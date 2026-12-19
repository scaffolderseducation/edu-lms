import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    if (process.env.NODE_ENV !== "production") {
      // Log component error cleanly in non-test/dev environments
      // eslint-disable-next-line no-console
      console.error("UI ErrorBoundary caught:", error, errorInfo);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            maxWidth: "620px",
            margin: "60px auto",
            padding: "28px",
            borderRadius: "14px",
            background: "#ffffff",
            border: "1px solid #d9e2ef",
            boxShadow: "0 4px 18px rgba(15, 44, 44, 0.08)",
            textAlign: "center",
            fontFamily: "system-ui, sans-serif",
          }}
        >
          <h2 style={{ marginTop: 0, color: "#0f2c2c" }}>
            Temporary Page Recovery
          </h2>
          <p style={{ color: "#475569", lineHeight: 1.6 }}>
            Something interrupted this view (for example after a live site update
            or brief connection drop). All learning tools and saved progress remain safe.
          </p>
          <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                padding: "10px 18px",
                borderRadius: "8px",
                border: "none",
                background: "#1d4ed8",
                color: "#ffffff",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Reload Page
            </button>
            <a
              href="/"
              onClick={() => this.setState({ hasError: false })}
              style={{
                padding: "10px 18px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                background: "#f8fafc",
                color: "#0f172a",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              Go to Homepage
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
