"use client";

import Link from "next/link";
import { useFotoProfil } from "../../lib/fotoprofile";
import { useCurrentUser } from "../../lib/useCurrentUser";

export default function FotoProfilMini() {
  const { foto } = useFotoProfil();
  const { username } = useCurrentUser();

  return (
    <Link href="/profile" title="Profil" style={{ display: "flex", flexShrink: 0 }}>
      {foto ? (
        <img
          src={foto}
          alt="Foto profil"
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            objectFit: "cover",
            border: "2px solid #00a8ff",
          }}
        />
      ) : (
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            background: "#00a8ff",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "bold",
          }}
        >
          {username ? username.charAt(0).toUpperCase() : "?"}
        </div>
      )}
    </Link>
  );
}