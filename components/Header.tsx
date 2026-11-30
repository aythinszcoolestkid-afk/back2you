"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/lib/types";
import { ArchiveIcon, BackIcon, MessageIcon, PlusCircle, SearchIcon, UserIcon } from "./Icons";

const TABS = [
  { href: "/", label: "Found", Icon: SearchIcon },
  { href: "/post", label: "Post", Icon: PlusCircle },
  { href: "/mine", label: "My posts", Icon: ArchiveIcon },
  { href: "/inbox", label: "Inbox", Icon: MessageIcon },
];
const AUTH = ["/login", "/welcome", "/reset-password"];

export default function Header() {
  const path = usePathname();
  const router = useRouter();
  const [uid, setUid] = useState<string | null>(null);
  const [me, setMe] = useState<Profile | null>(null);
  const [unread, setUnread] = useState(0);
  const [perm, setPerm] = useState("unsupported");
  const [menu, setMenu] = useState(false);

  useEffect(() => { if (typeof Notification !== "undefined") setPerm(Notification.permission); }, []);
  useEffect(() => { setMenu(false); }, [path]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUid(data.session?.user.id ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setUid(s?.user.id ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!uid) { setMe(null); return; }
    supabase.from("profiles").select("*").eq("id", uid).maybeSingle().then(({ data }) => setMe(data as Profile | null));
  }, [uid, path]);

  const countUnread = useCallback(async () => {
    if (!uid) return;
    const { count } = await supabase.from("messages").select("id", { count: "exact", head: true }).is("read_at", null).neq("sender_id", uid);
    setUnread(count ?? 0);
  }, [uid]);

  useEffect(() => { countUnread(); }, [countUnread, path]);

  useEffect(() => {
    if (!uid) return;
    const channel = supabase
      .channel("inbox-" + uid)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, (payload) => {
        const m = payload.new as { sender_id: string; body: string; claim_id: string };
        if (m.sender_id === uid) return;
        countUnread();
        const viewing = window.location.pathname.includes(m.claim_id);
        if (typeof Notification !== "undefined" && Notification.permission === "granted" && (document.hidden || !viewing)) {
          new Notification("New message on Back2You", { body: m.body.slice(0, 80) });
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [uid, countUnread]);

  if (AUTH.includes(path) || !uid) return null;

  const isTab = TABS.some((t) => t.href === path);
  const idx = TABS.findIndex((t) => t.href === path);
  const ActiveIcon = TABS[Math.max(idx, 0)].Icon;
  const detailTitle = path.startsWith("/item/") ? "Item Details" : path.startsWith("/chat/") ? "Chat Session" : "";

  const profileBtn = (
    <div className="prof">
      <button className="prof-btn" onClick={() => setMenu(!menu)} aria-label="Account menu" aria-expanded={menu}>
        {me ? <span className="prof-av" style={{ background: me.avatar_color }}>{me.avatar_emoji}</span> : <UserIcon size={16} />}
      </button>
      {menu && (
        <div className="prof-menu" role="menu">
          <div className="prof-name">@{me?.username ?? "student"}</div>
          {perm === "default" && (
            <button role="menuitem" onClick={async () => { setPerm(await Notification.requestPermission()); setMenu(false); }}>Turn on alerts</button>
          )}
          <button role="menuitem" onClick={async () => { await supabase.auth.signOut(); router.replace("/login"); }}>Sign out</button>
        </div>
      )}
    </div>
  );

  return (
    <>
      <header className="app-top">
        <div className="app-top-in">
          {isTab ? (
            <>
              <span style={{ width: 32 }} />
              <Link href="/" className="app-logo" aria-label="Back2You home">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo-full.svg" alt="Back2You" />
              </Link>
              {profileBtn}
            </>
          ) : (
            <>
              <button className="back-btn" onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))} aria-label="Go back">
                <BackIcon size={22} />
              </button>
              <div className="app-title-right">
                <span>{detailTitle}</span>
                {profileBtn}
              </div>
            </>
          )}
        </div>
      </header>

      {isTab && (
        <nav className="gnav" aria-label="Main" style={{ "--i": Math.max(idx, 0) } as React.CSSProperties}>
          <span className="gnav-shadow" aria-hidden />
          <span className="gnav-bar" aria-hidden />
          <span className="gnav-bubble" aria-hidden key={idx}><ActiveIcon size={22} /></span>
          <ul>
            {TABS.map(({ href, label, Icon }) => (
              <li key={href}>
                <Link href={href} className={path === href ? "on" : ""} aria-current={path === href ? "page" : undefined}>
                  <span className="gnav-ic"><Icon size={22} />{href === "/inbox" && unread > 0 && path !== href && <i className="badge">{unread}</i>}</span>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
