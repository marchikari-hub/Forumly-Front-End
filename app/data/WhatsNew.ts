export type UpdateType = "feature" | "improvement" | "fix" | "announcement";

export interface WhatsNewItem {
  id: string;
  version: string;
  type: UpdateType;
  titleId: string;
  titleEn: string;
  descriptionId: string;
  descriptionEn: string;
  date: string;
}

export const WHATS_NEW: WhatsNewItem[] = [
  {
    id: "update-1",
    version: "1.0.0",
    type: "announcement",
    titleId: "Forumly resmi diluncurkan",
    titleEn: "Forumly is officially launched",
    descriptionId: "Forumly kini tersedia sebagai platform diskusi untuk berbagi dan berinteraksi.",
    descriptionEn: "Forumly is now available as a discussion platform to share and interact.",
    date: "2026-11-01",
  },
  {
    id: "update-2",
    version: "1.1.0",
    type: "feature",
    titleId: "Fitur chat dan tanda bintang",
    titleEn: "Chat and starred users",
    descriptionId: "Kirim pesan langsung, beri tanda bintang pada user, hapus percakapan, dan edit pesan.",
    descriptionEn: "Send direct messages, star users, delete conversations, and edit messages.",
    date: "2026-11-28",
  },
];