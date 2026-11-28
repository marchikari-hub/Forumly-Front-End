"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function InboxBadge() {
    const pathname = usePathname();
    const [count, setCount] = useState(0);

    const refresh = useCallback(async () => {
        try {
        const res = await fetch("/api/inbox/unread", { cache: "no-store" });
        const data = await res.json();
        setCount(data.count ?? 0);
        } catch {
        setCount(0);
        }
    }, []);

    useEffect(() => {
        refresh();
        const poll = setInterval(refresh, 15000);
        window.addEventListener("forumly:inbox", refresh);
        return () => {
        clearInterval(poll);
        window.removeEventListener("forumly:inbox", refresh);
        };
    }, [refresh, pathname]);

    return (
        <Link
        href="/inbox"
        aria-label="Inbox"
        style={{
            position: "fixed",
            top: 16,
            right: 16,
            zIndex: 1000,
            width: 44,
            height: 44,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "50%",
            background: "var(--bg-card, #ffffff)",
            border: "1px solid rgba(128, 128, 128, 0.3)",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
            fontSize: 20,
            textDecoration: "none",
        }}
        >
        🔔
        {count > 0 && (
            <span
            style={{
                position: "absolute",
                top: -4,
                right: -4,
                minWidth: 20,
                padding: "1px 6px",
                borderRadius: 10,
                background: "#e41e3f",
                color: "#ffffff",
                fontSize: 11,
                fontWeight: 700,
                textAlign: "center",
            }}
            >
            {count > 99 ? "99+" : count}
            </span>
        )}
        </Link>
    );
}