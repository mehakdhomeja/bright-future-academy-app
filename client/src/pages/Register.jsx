import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, setAuthSession } from "../api";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token, user } = await api("/api/auth/register", {
        method: "POST",
        body: form,
      });
      setAuthSession(token, user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel auth-box">
      <h2 style={{ margin: "0 0 6px" }}>Create Student Account</h2>
      <p style={{ margin: "0 0 18px", color: "var(--muted)", fontSize: "0.92rem" }}>
        Register to enroll in courses, bookmark programs, and track your module progress.
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={submit} className="form-stack">
        <div className="field">
          <label>Full Name</label>
          <input
            required
            placeholder="e.g., Fatima Ali"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <div className="field">
          <label>Email Address</label>
          <input
            required
            type="email"
            placeholder="fatima@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>

        <div className="field">
          <label>Phone Number</label>
          <input
            placeholder="+92 300 0000000"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>

        <div className="field">
          <label>Password (min. 6 characters)</label>
          <input
            required
            type="password"
            placeholder="Create a strong password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>

        <button className="btn" disabled={loading}>
          {loading ? "Creating account..." : "Register & Open Dashboard"}
        </button>
      </form>

      <p style={{ margin: "16px 0 0", fontSize: "0.9rem", textAlign: "center" }}>
        Already have an account?{" "}
        <Link to="/login" style={{ color: "var(--primary)", fontWeight: 600 }}>
          Sign in
        </Link>
      </p>
    </div>
  );
}
