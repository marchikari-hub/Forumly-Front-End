"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Username of the logged-in user (null = not logged in), plus whether the first check finished.
export function useCurrentUser() {
  const pathname = usePathname();
  const [username, setUsername] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [createdAt, setCreatedAt] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        setUsername(d.username ?? null);
        setEmail(d.email ?? null);
        setCreatedAt(d.createdAt ?? null);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, [pathname]);

  return { username, email, createdAt, ready };
}
