"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Item } from "@/lib/types";
import { useUser } from "@/components/useUser";
import { whenLabel } from "@/lib/time";
import { CameraIcon, CheckIcon, ClockIcon, CloseIcon, HelpSquare, InfoIcon, LockIcon, PinIcon, SendIcon, ShieldOutline, UserCheck } from "@/components/Icons";

type MyClaim = { id: string; status: "pending" | "approved" | "rejected" };

export default function ItemPage() {
  const { id } = useParams<{ id: string }>();
  const { user, profile, loading } = useUser();
  const [item, setItem] = useState<Item | null>(null);
  const [claim, setClaim] = useState<MyClaim | null>(null);
  const [fetching, setFetching] = useState(true);
  const [sheet, setSheet] = useState(false);
  const [answer, setAnswer] = useState("");
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const [it, cl] = await Promise.all([
      supabase.from("items").select("*, profiles:finder_id(username, avatar_emoji, avatar_color)").eq("id", id).maybeSingle(),
      supabase.from("claims").select("id, status").eq("item_id", id).eq("claimer_id", user.id).maybeSingle(),
    ]);
    setItem((it.data as unknown as Item) ?? null);
    setClaim((cl.data as MyClaim | null) ?? null);
    setFetching(false);
  }, [id, user]);

  useEffect(() => { load(); }, [load]);

  async function send() {
    if (!item) return;
    if (!answer.trim()) { setErr("Type your answer first."); return; }
    setSending(true); setErr("");
    const { error } = await supabase.from("claims").insert({ item_id: item.id, answer: answer.trim() });
    setSending(false);
    if (error) { setErr(error.code === "23505" ? "You already claimed this item." : "Could not send your claim. Try again."); return; }
    setSheet(false); setAnswer(""); setSent(true); load();
  }

  if (loading || !profile || fetching) return <p className="empty">Loading…</p>;
  if (!item) return <p className="note-err">This item is no longer available.</p>;

  const mine = item.finder_id === user?.id;
  const who = item.profiles;

  return (
    <div className="app-page item-page">
      <div className="it-photo">
        {item.photo_url
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={item.photo_url} alt={item.title} />
          : <div className="it-noimg">{item.category}</div>}
        {item.photo_url && <span className="it-badge"><CameraIcon size={13} /> Original photo</span>}
      </div>

      <h1 className="it-title">{item.title}</h1>
      <div className="it-tags">
        {item.brand && <span className="tag">Brand: {item.brand}</span>}
        {item.color && <span className="tag">Colour: {item.color}</span>}
        <span className="tag"><LockIcon size={12} /> Owner check required</span>
      </div>

      {item.description && <p className="it-desc">{item.description}</p>}

      <div className="it-card">
        <div className="it-row"><span className="it-ic"><PinIcon size={18} /></span><div><small>Location found</small><b>{item.location}</b></div></div>
        <div className="it-row"><span className="it-ic"><ClockIcon size={18} /></span><div><small>Time logged</small><b>{whenLabel(item.created_at)}</b></div></div>
        <div className="it-row"><span className="it-ic"><ShieldOutline size={18} /></span><div><small>Current safe custody</small><b>{item.kept_at}</b></div></div>
        <div className="it-row"><span className="it-ic" style={{ background: who?.avatar_color }}>{who?.avatar_emoji ?? "🙂"}</span><div><b>Posted by @{who?.username ?? "student"}</b></div></div>
      </div>

      {sent && (
        <div className="ok-card">
          <span className="ic"><CheckIcon size={18} /></span>
          <div><span className="tag-g">Confirmation · Active</span><b>Claim sent to @{who?.username}.</b>
            <span>You&apos;ll get a message once the finder approves it. Keep your student ID ready for the handover.</span></div>
        </div>
      )}

      {!mine && !claim && (
        <div className="it-info"><InfoIcon size={16} /><span>To claim this item you&apos;ll answer a question only the real owner can answer. The finder reviews your answer before opening a chat.</span></div>
      )}

      <div className="it-cta">
        {mine ? <Link href="/mine" className="pbtn ghost">This is your post. Manage it</Link>
          : claim?.status === "approved" ? <Link href={`/chat/${claim.id}`} className="pbtn">Open chat with @{who?.username}</Link>
          : claim?.status === "rejected" ? <button className="pbtn" disabled>Claim was not approved</button>
          : claim ? <button className="pbtn" disabled>Claim sent. Waiting for the finder</button>
          : <button className="pbtn" onClick={() => { setSheet(true); setErr(""); }}><UserCheck size={18} /> This is mine</button>}
      </div>

      {sheet && (
        <div className="sheet-wrap" onClick={() => setSheet(false)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label="Claim item" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="sheet-head"><h2>Claim item</h2><button onClick={() => setSheet(false)} aria-label="Close"><CloseIcon size={22} /></button></div>
            <div className="sheet-q">
              <span><HelpSquare size={13} /> Finder&apos;s verification question:</span>
              <b>{item.question}</b>
              <p>Answer specifically so @{who?.username} knows it belongs to you.</p>
            </div>
            <label className="a-label" htmlFor="ans">Your answer</label>
            <input id="ans" className="a-input" style={{ background: "#fff", boxShadow: "0 1px 2px rgba(0,0,0,.08)", margin: "6px 0 8px" }}
              placeholder="e.g. Yellow MTN sticker with torn corner" value={answer} onChange={(e) => setAnswer(e.target.value)} />
            <p className="sheet-note">Only the finder will review this response.</p>
            {err && <p className="note-err">{err}</p>}
            <button className="pbtn" onClick={send} disabled={sending}>{sending ? "Sending…" : <>Send claim <SendIcon size={16} /></>}</button>
          </div>
        </div>
      )}
    </div>
  );
}
