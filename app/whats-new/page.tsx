
"use client";

import { useForumContent } from "../components/ForumContent";
import { WHATS_NEW, UpdateType } from "../data/WhatsNew";
import {
  Sparkles,
  Wrench,
  Bug,
  Megaphone,
  CalendarDays,
  Rocket,
} from "lucide-react";

const typeConfig: Record<
  UpdateType,
  { labelId: string; labelEn: string; color: string; icon: typeof Sparkles }
> = {
  feature: {
    labelId: "FITUR BARU",
    labelEn: "NEW FEATURE",
    color: "#8b5cf6",
    icon: Sparkles,
  },
  improvement: {
    labelId: "PENINGKATAN",
    labelEn: "IMPROVEMENT",
    color: "#2563eb",
    icon: Wrench,
  },
  fix: {
    labelId: "PERBAIKAN",
    labelEn: "BUG FIX",
    color: "#16a34a",
    icon: Bug,
  },
  announcement: {
    labelId: "PENGUMUMAN",
    labelEn: "ANNOUNCEMENT",
    color: "#d97706",
    icon: Megaphone,
  },
};

export default function WhatsNewPage() {
  const { t } = useForumContent();

  const sortedUpdates = [...WHATS_NEW].sort(
    (a, b) =>
      new Date(b.date).getTime() -
      new Date(a.date).getTime()
  );

  const latestUpdate = sortedUpdates[0];

  const formatDate = (date: string) =>
    new Date(date + "T00:00:00").toLocaleDateString(
      undefined,
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    );

  return (
    <div style={{ padding: "8px 0 40px" }}>
      {/* HEADER */}
      <div style={{ marginBottom: 28 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 8,
          }}
        >
          <Rocket size={26} color="var(--accent)" />
          <h2
            style={{
              fontSize: 25,
              fontWeight: 800,
              color: "var(--text-main)",
              margin: 0,
            }}
          >
            {t("Pembaruan", "What's New")}
          </h2>
        </div>

        <p
          style={{
            color: "var(--text-muted)",
            fontSize: 14,
            margin: 0,
            lineHeight: 1.7,
          }}
        >
          {t(
            "Temukan fitur terbaru, peningkatan, dan perubahan di Forumly.",
            "Discover the latest features, improvements, and changes to Forumly."
          )}
        </p>
      </div>

      {/* LATEST UPDATE */}
      {latestUpdate && (
        <section
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-color)",
            borderRadius: 14,
            padding: 22,
            marginBottom: 30,
            borderLeft: "4px solid var(--accent)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              flexWrap: "wrap",
              marginBottom: 14,
            }}
          >
            <span
              style={{
                background: "var(--accent-soft)",
                color: "var(--accent)",
                padding: "5px 10px",
                borderRadius: 20,
                fontSize: 11,
                fontWeight: 800,
              }}
            >
              ✨ {t("PEMBARUAN TERBARU", "LATEST UPDATE")}
            </span>

            <span
              style={{
                fontSize: 12,
                color: "var(--text-muted)",
              }}
            >
              v{latestUpdate.version}
            </span>
          </div>

          <h3
            style={{
              fontSize: 20,
              fontWeight: 750,
              color: "var(--text-main)",
              marginBottom: 8,
            }}
          >
            {t(latestUpdate.titleId, latestUpdate.titleEn)}
          </h3>

          <p
            style={{
              fontSize: 14,
              color: "var(--text-muted)",
              lineHeight: 1.7,
              marginBottom: 12,
            }}
          >
            {t(
              latestUpdate.descriptionId,
              latestUpdate.descriptionEn
            )}
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              color: "var(--text-muted)",
              fontSize: 12,
            }}
          >
            <CalendarDays size={14} />
            {formatDate(latestUpdate.date)}
          </div>
        </section>
      )}

      {/* UPDATE HISTORY */}
      <div style={{ marginBottom: 18 }}>
        <h3
          style={{
            fontSize: 17,
            fontWeight: 750,
            color: "var(--text-main)",
            margin: 0,
          }}
        >
          {t("Riwayat Pembaruan", "Update History")}
        </h3>
      </div>

      <div style={{ display: "grid", gap: 14 }}>
        {sortedUpdates.map((update, index) => {
          const config = typeConfig[update.type];
          const Icon = config.icon;

          return (
            <article
              key={update.id}
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-color)",
                borderRadius: 12,
                padding: "18px 20px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 10,
                  marginBottom: 12,
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    color: config.color,
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: ".4px",
                  }}
                >
                  <Icon size={14} />
                  {t(config.labelId, config.labelEn)}
                </span>

                <span
                  style={{
                    color: "var(--text-muted)",
                    fontSize: 12,
                  }}
                >
                  v{update.version}
                </span>
              </div>

              <h4
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: "var(--text-main)",
                  marginBottom: 7,
                }}
              >
                {t(update.titleId, update.titleEn)}
              </h4>

              <p
                style={{
                  color: "var(--text-muted)",
                  fontSize: 13,
                  lineHeight: 1.7,
                  marginBottom: 12,
                }}
              >
                {t(
                  update.descriptionId,
                  update.descriptionEn
                )}
              </p>

              <div
                style={{
                  color: "var(--text-muted)",
                  fontSize: 12,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <CalendarDays size={13} />
                {formatDate(update.date)}
              </div>
            </article>
          );
        })}
      </div>

      {sortedUpdates.length === 0 && (
        <p style={{ color: "var(--text-muted)" }}>
          {t(
            "Belum ada pembaruan.",
            "No updates available yet."
          )}
        </p>
      )}
    </div>
  );
}
