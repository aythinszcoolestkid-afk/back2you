import type { ProfileLite } from "@/lib/types";

export default function Avatar({ p, size = 32 }: { p?: Pick<ProfileLite, "avatar_emoji" | "avatar_color"> | null; size?: number }) {
  return (
    <span
      className="avatar"
      aria-hidden
      style={{ width: size, height: size, fontSize: size * 0.58, background: p?.avatar_color ?? "#dde3e9" }}
    >
      {p?.avatar_emoji ?? "🙂"}
    </span>
  );
}
