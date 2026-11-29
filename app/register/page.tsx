"use client";

import Link from "next/link";
import { useState, FormEvent } from "react";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Konfirmasi password tidak sama.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Gagal mendaftar.");
        setLoading(false);
        return;
      }
      window.location.href = "/";
    } catch {
      setError("Tidak bisa terhubung ke server.");
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <form onSubmit={onSubmit} className="post-card" style={{ width: "100%", maxWidth: 400, padding: 28 }}>
        <h1 style={{ color: "var(--accent)", fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Forumly</h1>
        <p style={{ color: "var(--text-muted)", marginBottom: 20 }}>Buat akun baru untuk ikut berdiskusi.</p>

        {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}

        <label htmlFor="username" className="form-label">Username</label>
        <input
          id="username" className="form-control mb-1" autoComplete="username" autoFocus
          value={username} onChange={(e) => setUsername(e.target.value)}
        />
        <div style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 16 }}>
          3–20 karakter: huruf, angka, titik, atau garis bawah.
        </div>

        <label htmlFor="email" className="form-label">Email</label>
        <input
          id="email" type="email" className="form-control mb-3" autoComplete="email"
          value={email} onChange={(e) => setEmail(e.target.value)}
        />

        <label htmlFor="password" className="form-label">Password</label>
        <input
          id="password" type="password" className="form-control mb-1" autoComplete="new-password"
          value={password} onChange={(e) => setPassword(e.target.value)}
        />
        <div style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 16 }}>Minimal 6 karakter.</div>

        <label htmlFor="confirm" className="form-label">Konfirmasi password</label>
        <input
          id="confirm" type="password" className="form-control mb-4" autoComplete="new-password"
          value={confirm} onChange={(e) => setConfirm(e.target.value)}
        />

        <button type="submit" className="btn btn-primary w-100" disabled={loading}>
          {loading ? "Memproses..." : "Daftar"}
        </button>

        <p style={{ color: "var(--text-muted)", textAlign: "center", marginTop: 16, marginBottom: 0 }}>
          Sudah punya akun? <Link href="/login" style={{ color: "var(--accent)" }}>Masuk</Link>
        </p>
      </form>
    </div>
  );
}
