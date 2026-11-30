"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { ProfileLite } from "@/lib/types";
import { useUser } from "@/components/useUser";
import { whenLabel, timeOnly } from "@/lib/time";
import { MessageIcon, SearchIcon } from "@/components/Icons";

type Row = {
  id: string;
  status: "pending" | "approved" | "rejected";
  claimer_id: string;
  items: { title: string; finder_id: string; profiles: ProfileLite | null } | null;
  profiles: ProfileLite | null;
};
type Last = { claim_id: string; sender_id: string; body: string; created_at: string; read_at: string | null };

function short(iso: string) {
  const w = whenLabel(iso);
  return w.startsWith("Today") ? timeOnly(iso) : w.startsWith("Yesterday") ? "Yesterday" : w.replace(/^Today, /, "");
}

export default function InboxPage() {
  const { user, profile, loading } = useUser();
  const [rows, setRows] = useState<Row[]>([]);
  const [msgs, setMsgs] = useState<Last[]>([]);
  const [fetching, setFetching] = useState(true);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data, error } = await supabase
        .from("claims")
        .select("id, status, claimer_id, items(title, finder_id, profiles:finder_id(username, avatar_emoji, avatar_color)), profiles:claimer_id(username, avatar_emoji, avatar_color)")
        .order("created_at", { ascending: false });
      if (error) { setErr("Could not load your inbox. Refresh to try again."); setFetching(false); return; }
      const list = data as unknown as Row[];
      setRows(list);
      const ids = list.filter((r) => r.status === "approved").map((r) => r.id);
      if (ids.length) {
        const m = await supabase.from("messages").select("claim_id, sender_id, body, created_at, read_at")
          .in("claim_id", ids).order("created_at", { ascending: false }).limit(400);
        if (m.data) setMsgs(m.data as Last[]);
      }
      setFetching(false);
    })();
  }, [user]);

  const convos = useMemo(() => {
    return rows.map((r) => {
      const iAmClaimer = r.claimer_id === user?.id;
      const other = iAmClaimer ? r.items?.profiles : r.profiles;
      const mine = msgs.filter((m) => m.claim_id === r.id);
      const last = mine[0];
      const unread = mine.filter((m) => m.sender_id !== user?.id && !m.read_at).length;
      return { r, other, iAmClaimer, last, unread, sortKey: last?.created_at ?? "" };
    }).sort((a, b) => b.sortKey.localeCompare(a.sortKey));
  }, [rows, msgs, user]);

  const shown = convos.filter(({ r, other, last }) => {
    const s = q.trim().toLowerCase();
    return !s || `${other?.username ?? ""} ${r.items?.title ?? ""} ${last?.body ?? ""}`.toLowerCase().includes(s);
  });
  const people = convos.filter((c) => c.r.status === "approved");

  if (loading || !profile || fetching) return <p className="empty">Loading…</p>;

  return (
    <div className="inbox-page">
      <section className="in-hero">
        <label className="in-search">
          <SearchIcon size={16} />
          <input aria-label="Search chats" placeholder="Search chats..." value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <h1 className="in-title">Let&apos;s Get It<br />Back2You</h1>
        {people.length > 0 && (
          <div className="in-people">
            {people.map(({ r, other }) => (
              <Link key={r.id} href={`/chat/${r.id}`} className="in-person">
                <span className="av" style={{ background: other?.avatar_color }}>{other?.avatar_emoji ?? "🙂"}</span>
                <span>{other?.username ?? "student"}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {err && <p className="note-err" style={{ margin: 16 }}>{err}</p>}

      <section className="in-list">
        {convos.length === 0 ? (
          <div className="in-empty">
            <span className="in-empty-ic"><MessageIcon size={22} /></span>
            <b>No active handovers or messages right now.</b>
            <p>Matches and approved claims will appear here.</p>
          </div>
        ) : shown.length === 0 ? (
          <div className="in-empty"><p>No chats match your search.</p></div>
        ) : shown.map(({ r, other, iAmClaimer, last, unread }) => {
          const approved = r.status === "approved";
          const href = approved ? `/chat/${r.id}` : iAmClaimer ? `/item/${r.id}` : "/mine";
          const preview = last
            ? `${last.sender_id === user?.id ? "You: " : ""}${last.body}`
            : approved ? `Handover approved · ${r.items?.title ?? ""}` : r.status === "pending" ? (iAmClaimer ? "Waiting for the finder to review" : "Needs your review in My posts") : "Claim was not approved";
          return (
            <Link key={r.id} href={approved ? `/chat/${r.id}` : href} className="in-row">
              <span className="in-av" style={{ background: other?.avatar_color }}>{other?.avatar_emoji ?? "🙂"}</span>
              <span className="in-main">
                <b>@{other?.username ?? "student"}</b>
                <span className="in-msg">{preview}</span>
              </span>
              <span className="in-side">
                <span>{last ? short(last.created_at) : approved ? "" : r.status === "pending" ? "Pending" : ""}</span>
                {unread > 0 && <span className="in-unread" aria-label={`${unread} unread`}>{unread}</span>}
              </span>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
