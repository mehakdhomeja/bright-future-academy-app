import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { api } from "../api";
import { ACADEMY } from "../config";

const emptyForm = { name: "", email: "", subject: "", message: "" };

export default function Contact() {
  const [form, setForm] = useState(emptyForm);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setDone(false);
    setSending(true);
    try {
      await api("/api/contact", { method: "POST", body: form });
      setDone(true);
      setForm(emptyForm);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="detail-layout">
      <div className="panel">
        <h2 style={{ margin: "0 0 6px" }}>Send Us a Message</h2>
        <p style={{ margin: "0 0 18px", color: "var(--muted)", fontSize: "0.92rem" }}>
          Have questions about admissions, schedules, or fee installments? Reach out and our team will respond promptly.
        </p>

        {done && (
          <div className="alert alert-success">
            Message sent successfully! Thank you for contacting {ACADEMY.name}.
          </div>
        )}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={submit} className="form-stack">
          <div className="form-grid">
            <div className="field">
              <label>Your Name</label>
              <input required name="name" placeholder="Full name" value={form.name} onChange={change} />
            </div>
            <div className="field">
              <label>Email Address</label>
              <input
                required
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={change}
              />
            </div>
          </div>

          <div className="field">
            <label>Subject</label>
            <input
              name="subject"
              placeholder="e.g., Admission Inquiry / Class Timings"
              value={form.subject}
              onChange={change}
            />
          </div>

          <div className="field">
            <label>Message</label>
            <textarea
              required
              rows={4}
              name="message"
              placeholder="Write your message here..."
              value={form.message}
              onChange={change}
            />
          </div>

          <div>
            <button className="btn" disabled={sending}>
              {sending ? "Sending..." : "Send Message"}
            </button>
          </div>
        </form>
      </div>

      <aside className="panel">
        <h3 style={{ margin: "0 0 14px" }}>Campus Information</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, fontSize: "0.92rem" }}>
          <div style={{ display: "flex", gap: 12 }}>
            <Phone size={20} color="#1e3a8a" />
            <div>
              <strong>Phone & WhatsApp</strong>
              <div style={{ color: "var(--muted)" }}>{ACADEMY.phone}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <Mail size={20} color="#1e3a8a" />
            <div>
              <strong>Admissions Email</strong>
              <div style={{ color: "var(--muted)" }}>{ACADEMY.email}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <MapPin size={20} color="#1e3a8a" />
            <div>
              <strong>Campus Address</strong>
              <div style={{ color: "var(--muted)" }}>{ACADEMY.address}</div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
