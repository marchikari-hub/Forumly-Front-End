"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// Tracks which posts the current user has favorited, for the static feed
// (keys are post ids such as "post-1"). Server is the source of truth.
export function useFavorites() {
  const router = useRouter();
  const [keys, setKeys] = useState<Set<string>>(new Set());

  useEffect(() => {
    let alive = true;
    fetch("/api/favorites?lite=1", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (alive && d) setKeys(new Set<string>([...d.ids.map(String), ...d.sourceIds]));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const toggle = useCallback(
    async (key: string) => {
      const res = await fetch(`/api/items/${encodeURIComponent(key)}/favorite`, { method: "POST" });
      if (res.status === 401) return router.push("/login");
      if (!res.ok) return;
      const { favorited } = await res.json();
      setKeys((prev) => {
        const next = new Set(prev);
        if (favorited) next.add(key);
        else next.delete(key);
        return next;
      });
    },
    [router]
  );

  return { isFavorite: (key: string) => keys.has(key), toggle };
}
