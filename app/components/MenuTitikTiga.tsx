"use client";
import { useEffect, useRef, useState } from "react";

type Item = { label: string; onClick: () => void; danger?: boolean };

export default function MenuTitikTiga({
  items,
  light = false, // true kalau tombolnya di atas bubble berwarna (teks putih)
}: {
  items: Item[];
  light?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // tutup saat klik di luar
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative", display: "inline-block" }}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Menu"
        style={{
          background: "transparent",
          border: "none",
          cursor: "pointer",
          fontSize: 18,
          lineHeight: 1,
          padding: "2px 6px",
          color: light ? "#fff" : "inherit",
        }}
      >
        ⋮
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            right: 0,
            top: "100%",
            zIndex: 50,
            minWidth: 150,
            background: "var(--card-bg, #fff)",
            color: "var(--text, #222)",
            border: "1px solid rgba(0,0,0,.1)",
            borderRadius: 12,
            boxShadow: "0 8px 24px rgba(0,0,0,.15)",
            overflow: "hidden",
          }}
        >
          {items.map((it) => (
            <button
              key={it.label}
              onClick={() => {
                setOpen(false);
                it.onClick();
              }}
              style={{
                display: "block",
                width: "100%",
                textAlign: "left",
                padding: "10px 14px",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                fontSize: 14,
                color: it.danger ? "#e11d48" : "inherit",
              }}
            >
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}