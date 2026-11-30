"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Message, ProfileLite } from "@/lib/types";
import { useUser } from "@/components/useUser";
import { timeOnly, whenLabel } from "@/lib/time";
import { BadgeCheck, DoubleCheck, InfoIcon, SendIcon, ShieldCheck } from "@/components/Icons";

type ClaimInfo = {
  item_id: string;
  claimer_id: string;
  items: { title: string; kept_at: string; location: string; photo_url: string | null; finder_id: string; profiles: ProfileLite | null } | null;
  profiles: ProfileLite | null;
};

const QUICK = ["👍 Sounds good", "🛡️ Security slip ready", "🪪 Bring your ID"];

export default function ChatPage() {
  const { claimId } = useParams<{ claimId: string }>();
  const { user, profile, loading } = useUser();
  const [info, setInfo] = useState<ClaimInfo | null>(null);
  const [msgs, setMsgs] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [ready, setReady] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);

  const markRead = useCallback(async () => {
    if (!user) return;
    await supabase.from("messages").update({ read_at: new Date().toISOString() })
      .eq("claim_id", claimId).neq("sender_id", user.id).is("read_at", null);
  }, [claimId, user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      const [c, m] = await Promise.all([
        supabase.from("claims")
          .select("item_id, claimer_id, items(title, kept_at, location, photo_url, finder_id, profiles:finder_id(username, avatar_emoji, avatar_color)), profiles:claimer_id(username, avatar_emoji, avatar_color)")
          .eq("id", claimId).maybeSingle(),
        supabase.from("messages").select("*").eq("claim_id", claimId).order("created_at", { ascending: true }),
      ]);
      if (!active) return;
      if (c.error || !c.data || m.error) setErr("This chat isn't available. The claim may not be approved yet.");
      else { setInfo(c.data as unknown as ClaimInfo); setMsgs(m.data as Message[]); markRead(); }
      setReady(true);
    })();

    const channel = supabase
      .channel("chat-" + claimId)
      .on("postgres_changes", { event: "*", schema: "public", table: "messages", filter: `claim_id=eq.${claimId}` }, (p) => {
        const m = p.new as Message;
        if (p.eventType === "INSERT") {
          setMsgs((cur) => (cur.some((x) => x.id === m.id) ? cur : [...cur, m]));
          if (m.sender_id !== user.id) markRead();
        } else if (p.eventType === "UPDATE") {
          setMsgs((cur) => cur.map((x) => (x.id === m.id ? m : x)));
        }
      })
      .subscribe();

    return () => { active = false; supabase.removeChannel(channel); };
  }, [claimId, user, markRead]);

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  async function post(body: string) {
    const clean = body.trim();
    if (!clean) return;
    const { data, error } = await supabase.from("messages").insert({ claim_id: claimId, body: clean }).select("*").single();
    if (error) { setErr("Message not sent. Try again."); return false; }
    setErr("");
    setMsgs((cur) => (cur.some((x) => x.id === (data as Message).id) ? cur : [...cur, data as Message]));
    return true;
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text;
    setText("");
    if ((await post(body)) === false) setText(body);
  }

  if (loading || !profile || !ready) return <p className="empty">Loading…</p>;
  if (!info) return <p className="note-err">{err || "Chat not found."}</p>;

  const iAmClaimer = info.claimer_id === user?.id;
  const other = iAmClaimer ? info.items?.profiles : info.profiles;
  const item = info.items;

  return (
    <div className="c-page">
      <div className="c-safe"><span className="c-shield"><ShieldCheck size={18} /></span>
        <p><b>Campus safety:</b> always hand over at an official campus post or security checkpoint.</p></div>

      <div className="c-item">
        {item?.photo_url
          // eslint-disable-next-line @next/next/no-img-element
          ? <img className="c-thumb" src={item.photo_url} alt="" />
          : <div className="c-thumb c-ph" aria-hidden>{item?.title.slice(0, 1)}</div>}
        <div className="c-item-main">
          <small><span>HANDOVER</span> · {item?.location}</small>
          <b>{item?.title}</b>
        </div>
        <Link href={`/item/${info.item_id}`} className="c-info" aria-label="View item details"><InfoIcon size={18} /></Link>
      </div>
      <div className="c-custody"><ShieldCheck size={13} /> Now with: {item?.kept_at}</div>

      <div className="c-list">
        {msgs.length === 0 && <p className="empty">Say hello and agree on when to meet.</p>}
        {msgs.map((m, i) => {
          const mine = m.sender_id === user?.id;
          const prev = msgs[i - 1];
          const newDay = !prev || new Date(prev.created_at).toDateString() !== new Date(m.created_at).toDateString();
          const showName = !mine && (!prev || prev.sender_id === user?.id || newDay);
          return (
            <div key={m.id}>
              {newDay && <div className="c-day"><span>{whenLabel(m.created_at)}</span></div>}
              {showName && <div className="c-name">@{other?.username ?? "student"} <BadgeCheck size={13} /></div>}
              <div className={`c-bubble ${mine ? "me" : "them"}`}>{m.body}</div>
              <div className={`c-time ${mine ? "me" : ""}`}>{timeOnly(m.created_at)}{mine && <span className={m.read_at ? "seen" : ""}><DoubleCheck size={14} /></span>}</div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>

      <div className="c-bar">
        {err && <p className="note-err" style={{ margin: "0 0 8px" }}>{err}</p>}
        <div className="c-quick">{QUICK.map((q) => <button key={q} type="button" onClick={() => post(q)}>{q}</button>)}</div>
        <form onSubmit={send}>
          <input aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..." maxLength={1000} />
          <button aria-label="Send" disabled={!text.trim()}><SendIcon size={20} /></button>
        </form>
      </div>
    </div>
  );
}
