import type { Item } from "@/lib/types";

export const ITEM_COLUMNS = `i.*,
  (SELECT COUNT(*) FROM reactions r WHERE r.item_id=i.id AND r.type='like') AS likes,
  (SELECT COUNT(*) FROM reactions r WHERE r.item_id=i.id AND r.type='dislike') AS dislikes,
  (SELECT COUNT(*) FROM comments c WHERE c.item_id=i.id) AS ccount,
  EXISTS(SELECT 1 FROM reactions r WHERE r.item_id=i.id AND r.type='like' AND r.user=?) AS liked,
  EXISTS(SELECT 1 FROM reactions r WHERE r.item_id=i.id AND r.type='dislike' AND r.user=?) AS disliked,
  EXISTS(SELECT 1 FROM joined j WHERE j.item_id=i.id AND j.user=?) AS joined,
  EXISTS(SELECT 1 FROM favorites f WHERE f.item_id=i.id AND f.user=?) AS favorited`;

export function rowToItem(r: any, me: string): Item {
  return {
    id: r.id,
    category: r.category,
    community: r.community,
    meta: r.meta,
    title: r.title,
    content: r.content || "",
    titleEn: r.title_en || r.title,
    contentEn: r.content_en || r.content || "",
    metaEn: r.meta_en || r.meta,
    imageUrl: r.image_url ?? null,
    videoUrl: r.video_url ?? null,
    kind: r.kind,
    hasMedia: !!r.media_type,
    mediaType: r.media_type,
    mediaName: r.media_name,
    likes: r.base_likes + r.likes,
    dislikes: r.dislikes,
    commentCount: r.ccount,
    liked: !!r.liked,
    disliked: !!r.disliked,
    joined: !!r.joined,
    favorited: !!r.favorited,
    mine: !!me && r.category === "posts" && r.author === me && !r.source_id,
  };
}
