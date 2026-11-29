
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./WhatsNewCard.module.css";

interface WhatsNewCardProps {
  announcementId: string;
  title: string;
  description: string;
  href?: string;
  linkLabel?: string;
}

export default function WhatsNewCard({
  announcementId,
  title,
  description,
  href = "/explore",
  linkLabel = "Discover what's new",
}: WhatsNewCardProps) {
  const [visible, setVisible] = useState<boolean | null>(null);

  const storageKey = `forumly-dismissed-announcement-${announcementId}`;

  useEffect(() => {
    try {
      setVisible(localStorage.getItem(storageKey) !== "true");
    } catch {
      setVisible(true);
    }
  }, [storageKey]);

  const dismissAnnouncement = () => {
    try {
      localStorage.setItem(storageKey, "true");
    } catch {
        
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <section
      className={styles.card}
      aria-label="What's new announcement"
    >
      <div className={styles.topRow}>
        <div className={styles.label}>
          <span className={styles.dot} />
          WHAT'S NEW
        </div>

        <button
          type="button"
          className={styles.closeButton}
          onClick={dismissAnnouncement}
          aria-label="Dismiss announcement"
        >
          ×
        </button>
      </div>

      <h3 className={styles.title}>{title}</h3>

      <p className={styles.description}>
        {description}
      </p>

      <Link href={href} className={styles.link}>
        {linkLabel} →
      </Link>
    </section>
  );
}
