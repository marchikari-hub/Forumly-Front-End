
"use client";

import { useState } from "react";
import { useForumContent } from "../components/ForumContent";
import { Mail, Send, MessageCircle, CheckCircle } from "lucide-react";

export default function ContactUsPage() {
  const { t } = useForumContent();

  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setFeedback("");
    setSuccess(false);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Submission failed.");
      }

      setSuccess(true);
      setFeedback(
        t(
          "Pesan berhasil dikirim! Terima kasih telah menghubungi kami.",
          "Your message has been sent successfully. Thank you for contacting us!"
        )
      );

      setForm({
        name: "",
        email: "",
        subject: "",
        message: "",
      });

    } catch (error) {
      setSuccess(false);
      setFeedback(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid var(--border-color)",
    backgroundColor: "var(--input-bg)",
    color: "var(--text-main)",
    fontSize: "14px",
    outline: "none",
  } as const;

  return (
    <div style={{ padding: "8px 0 32px" }}>

      <div style={{ marginBottom: "24px" }}>
        <h2 style={{
          fontSize: "26px",
          fontWeight: 700,
          color: "var(--text-main)",
          marginBottom: "8px",
        }}>
          {t("Hubungi Kami", "Contact Us")}
        </h2>

        <p style={{
          color: "var(--text-muted)",
          fontSize: "14px",
          lineHeight: 1.6,
        }}>
          {t(
            "Punya pertanyaan, saran, atau menemukan masalah? Kami ingin mendengar darimu!",
            "Have a question, suggestion, or found a problem? We'd love to hear from you!"
          )}
        </p>
      </div>

      <div style={{
        backgroundColor: "var(--bg-card)",
        border: "1px solid var(--border-color)",
        borderRadius: "12px",
        padding: "24px",
      }}>

        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          marginBottom: "22px",
        }}>
          <MessageCircle color="var(--accent)" size={24} />

          <h3 style={{
            fontSize: "18px",
            fontWeight: 700,
            color: "var(--text-main)",
            margin: 0,
          }}>
            {t("Kirim Pesan", "Send Us a Message")}
          </h3>
        </div>

        <form onSubmit={handleSubmit}>

          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "16px",
            marginBottom: "16px",
          }}>

            <div>
              <label style={labelStyle}>
                {t("Nama", "Name")}
              </label>

              <input
                required
                maxLength={100}
                style={inputStyle}
                placeholder={t("Nama kamu", "Your name")}
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
              />
            </div>

            <div>
              <label style={labelStyle}>
                Email
              </label>

              <input
                required
                type="email"
                maxLength={254}
                style={inputStyle}
                placeholder="example@email.com"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
              />
            </div>
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>
              {t("Subjek", "Subject")}
            </label>

            <select
              required
              style={inputStyle}
              value={form.subject}
              onChange={(e) =>
                setForm({ ...form, subject: e.target.value })
              }
            >
              <option value="">
                {t("Pilih subjek", "Select a subject")}
              </option>
              <option value="General Question">
                {t("Pertanyaan Umum", "General Question")}
              </option>
              <option value="Bug Report">
                {t("Laporan Bug", "Bug Report")}
              </option>
              <option value="Feedback">
                {t("Saran dan Masukan", "Feedback")}
              </option>
              <option value="Account Problem">
                {t("Masalah Akun", "Account Problem")}
              </option>
              <option value="Other">
                {t("Lainnya", "Other")}
              </option>
            </select>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={labelStyle}>
              {t("Pesan", "Message")}
            </label>

            <textarea
              required
              maxLength={5000}
              rows={6}
              style={{
                ...inputStyle,
                resize: "vertical",
              }}
              placeholder={t(
                "Tuliskan pesanmu di sini...",
                "Write your message here..."
              )}
              value={form.message}
              onChange={(e) =>
                setForm({ ...form, message: e.target.value })
              }
            />
          </div>

          {feedback && (
            <div style={{
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "16px",
              backgroundColor: success
                ? "rgba(34,197,94,0.12)"
                : "rgba(239,68,68,0.12)",
              color: success ? "#16a34a" : "#ef4444",
              fontSize: "13px",
            }}>
              {feedback}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              padding: "12px 20px",
              backgroundColor: "var(--accent)",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              fontWeight: 600,
              fontSize: "14px",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
            }}
          >
            <Send size={16} />

            {loading
              ? t("Mengirim...", "Sending...")
              : t("Kirim Pesan", "Send Message")}
          </button>

        </form>
      </div>

      <div style={{
        marginTop: "16px",
        padding: "18px",
        backgroundColor: "var(--bg-card)",
        border: "1px solid var(--border-color)",
        borderRadius: "12px",
        display: "flex",
        gap: "12px",
        alignItems: "center",
      }}>
        <Mail color="var(--accent)" size={22} />

        <div>
          <strong style={{
            color: "var(--text-main)",
            fontSize: "14px",
          }}>
            {t("Butuh Bantuan?", "Need Help?")}
          </strong>

          <p style={{
            color: "var(--text-muted)",
            fontSize: "13px",
            margin: "4px 0 0",
          }}>
            {t(
              "Tim Forumly siap menerima pertanyaan dan masukanmu.",
              "The Forumly team welcomes your questions and feedback."
            )}
          </p>
        </div>
      </div>

    </div>
  );
}

const labelStyle = {
  display: "block",
  marginBottom: "7px",
  fontSize: "13px",
  fontWeight: 600,
  color: "var(--text-main)",
} as const;
