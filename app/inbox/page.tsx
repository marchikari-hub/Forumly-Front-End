"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { Notif } from "@/lib/types";
import { useForumContent } from "../components/ForumContent";
import "./inbox.css";

type Tab = "all" | "unread" | "messages";

const MESSAGES: Record<string, [string, string]> = {
  "liked your post in": ["menyukai postinganmu di", "liked your post in"],
  "commented on your post in": ["mengomentari postinganmu di", "commented on your post in"],
  "replied to your post in": ["membalas postinganmu di", "replied to your post in"],
  "welcome to": ["selamat datang di", "welcome to"],
  "sent you a direct message": ["mengirimmu pesan langsung", "sent you a direct message"],
};

const UNITS: Record<string, string> = { minutes: "menit", hours: "jam", days: "hari" };

export default function InboxPage() {
  const router = useRouter();
  const { t, lang } = useForumContent();
  const [list, setList] = useState<Notif[]>([]);
  const [tab, setTab] = useState<Tab>("all");

  const load = useCallback(async () => {
    const res = await fetch("/api/inbox", { cache: "no-store" });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    setList(await res.json());
  }, [router]);

  useEffect(() => {
    load();
    const poll = setInterval(load, 10000);
    return () => clearInterval(poll);
  }, [load]);

  const mark = async (body: { id?: number; all?: boolean }) => {
    setList((l) => l.map((n) => (body.all || n.id === body.id ? { ...n, unread: false } : n)));
    await fetch("/api/inbox", { method: "PATCH", body: JSON.stringify(body) });
    window.dispatchEvent(new Event("forumly:inbox"));
  };

  const messageText = (m: string) => {
    const entry = MESSAGES[m];
    return entry ? t(entry[0], entry[1]) : m;
  };

  const timeText = (time: string) => {
    const m = time.match(/^(\d+) (minutes|hours|days) ago$/);
    if (!m || lang === "en") return time;
    return `${m[1]} ${UNITS[m[2]]} lalu`;
  };

  const unreadCount = list.filter((n) => n.unread).length;
  const shown = list.filter(
    (n) => tab === "all" || (tab === "unread" && n.unread) || (tab === "messages" && n.type === "messages")
  );
  const tabs: [Tab, string][] = [
    ["all", t("Semua", "All")],
    ["unread", t("Belum dibaca", "Unread")],
    ["messages", t("Pesan", "Messages")],
  ];

  return (
    <div className="fm-page">
      <main className="ib-container">
        <div className="ib-head">
          <h2>
            Inbox
            {unreadCount > 0 && <span className="ib-count">{unreadCount}</span>}
          </h2>
          <button type="button" className="ib-markall" disabled={unreadCount === 0} onClick={() => mark({ all: true })}>
            {t("Tandai semua dibaca", "Mark all as read")}
          </button>
        </div>

        <div className="ib-tabs">
          {tabs.map(([key, label]) => (
            <button key={key} type="button" className={`ib-tab${tab === key ? " active" : ""}`} onClick={() => setTab(key)}>
              {label}
            </button>
          ))}
        </div>

        <div className="ib-content-list">
          {shown.map((n) => (
            <div key={n.id} className={`ib-card${n.unread ? " unread" : ""}`}>
              <div className="ib-avatar">{n.icon}</div>
              <div className="ib-details">
                <p>
                  <strong>{n.actor}</strong> {messageText(n.message)}
                  {n.community && <> <em>{n.community}</em></>}
                </p>
                {n.snippet && <blockquote className="ib-snippet">&quot;{n.snippet}&quot;</blockquote>}
                <span className="ib-time">{timeText(n.time)}</span>
                {n.postTitle && (
                  <Link href={"/search?q=" + encodeURIComponent(n.postTitle)} className="ib-reply-link">
                    {t("Lihat post", "View post")}
                  </Link>
                )}
                {n.type === "messages" && (
                  <Link href="/chat" className="ib-reply-link">{t("Balas lewat Chat", "Reply in Chat")}</Link>
                )}
              </div>
              {n.unread && (
                <button type="button" className="ib-read-btn" title={t("Tandai dibaca", "Mark as read")} onClick={() => mark({ id: n.id })}>
                  ✓
                </button>
              )}
            </div>
          ))}
        </div>

        <p className={`ib-empty${shown.length === 0 ? " show" : ""}`}>{t("Tidak ada notifikasi.", "No notifications.")}</p>
      </main>
    </div>
  );
}