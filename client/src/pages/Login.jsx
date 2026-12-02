import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, setAuthSession } from "../api";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token, user } = await api("/api/auth/login", {
        method: "POST",
        body: form,
      });
      setAuthSession(token, user);
      navigate(user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel auth-box">
      <h2 style={{ margin: "0 0 6px" }}>Welcome Back</h2>
      <p style={{ margin: "0 0 18px", color: "var(--muted)", fontSize: "0.92rem" }}>
        Sign in to access your Student or Admin Dashboard.
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={submit} className="form-stack">
        <div className="field">
          <label>Email Address</label>
          <input
            required
            type="email"
            placeholder="you@brightfuture.edu"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>

        <div className="field">
          <label>Password</label>
          <input
            required
            type="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>

        <button className="btn" disabled={loading}>
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div
        style={{
          marginTop: 18,
          padding: 12,
          borderRadius: 10,
          background: "#f8fafc",
          border: "1px solid var(--border)",
          fontSize: "0.82rem",
          color: "#475569",
        }}
      >
        <div>
          <strong>Demo Student:</strong> student@brightfuture.edu / student123
        </div>
        <div>
          <strong>Demo Admin:</strong> admin@brightfuture.edu / admin123
        </div>
      </div>

      <p style={{ margin: "16px 0 0", fontSize: "0.9rem", textAlign: "center" }}>
        New student?{" "}
        <Link to="/register" style={{ color: "var(--primary)", fontWeight: 600 }}>
          Create an account
        </Link>
      </p>
    </div>
  );
}
