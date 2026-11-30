"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Item } from "@/lib/types";
import { useUser } from "@/components/useUser";
import { ago, whenLabel } from "@/lib/time";
import { ArchiveIcon, BadgeCheck, CheckIcon, ClockIcon, InfoIcon, PinIcon, ShieldCheck } from "@/components/Icons";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();

export default function MinePage() {
  const { user, profile, loading } = useUser();
  const [items, setItems] = useState<Item[]>([]);
  const [secrets, setSecrets] = useState<Record<string, string>>({});
  const [fetching, setFetching] = useState(true);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("items")
      .select("*, claims(*, profiles:claimer_id(username, avatar_emoji, avatar_color))")
      .eq("finder_id", user.id)
      .order("created_at", { ascending: false });
    if (error) { setErr("Could not load your posts. Refresh to try again."); setFetching(false); return; }
    const list = data as unknown as Item[];
    setItems(list);
    if (list.length) {
      const { data: sec } = await supabase.from("item_secrets").select("item_id, answer").in("item_id", list.map((i) => i.id));
      setSecrets(Object.fromEntries((sec ?? []).map((s) => [s.item_id as string, s.answer as string])));
    }
    setFetching(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  async function decide(claimId: string, status: "approved" | "rejected") {
    const { error } = await supabase.from("claims").update({ status }).eq("id", claimId);
    if (error) setErr("Could not update the claim."); else load();
  }
  async function markReturned(id: string) {
    const { error } = await supabase.from("items").update({ status: "returned" }).eq("id", id);
    if (error) setErr("Could not update the item."); else load();
  }
  async function remove(id: string) {
    if (!confirm("Delete this post?")) return;
    const { error } = await supabase.from("items").delete().eq("id", id);
    if (error) setErr("Could not delete the item."); else load();
  }

  if (loading || !profile || fetching) return <p className="empty">Loading…</p>;

  const open = items.filter((i) => i.status === "open");
  const pending = items.reduce((n, i) => n + (i.claims ?? []).filter((c) => c.status === "pending").length, 0);

  if (items.length === 0) {
    return (
      <div className="app-page">
        <div className="empty-card">
          <div className="empty-ic"><ArchiveIcon size={22} /></div>
          <p>You haven&apos;t posted any found items yet.</p>
          <Link href="/post" className="pbtn">Report an item</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="app-page">
      <div className="m-stats">
        <div><span>Active posts</span><b>{open.length} <small>on campus</small></b></div>
        <div><span>Review claims</span><b className={pending ? "red" : ""}>{pending} <small className={pending ? "red" : ""}>{pending ? "action req." : "none waiting"}</small></b></div>
      </div>

      <div className="m-head">
        <div><h1 className="page-title" style={{ margin: 0 }}>Active listings</h1><p className="page-sub" style={{ margin: 0 }}>Manage found items you reported around campus</p></div>
        <span className="m-total">{items.length} Total</span>
      </div>
      {err && <p className="note-err">{err}</p>}

      {items.map((item) => {
        const secret = secrets[item.id] ?? "";
        const claims = item.claims ?? [];
        const pend = claims.filter((c) => c.status === "pending").length;
        return (
          <article className="m-card" key={item.id}>
            <Link href={`/item/${item.id}`} className="m-top">
              {item.photo_url
                // eslint-disable-next-line @next/next/no-img-element
                ? <img className="row-thumb" src={item.photo_url} alt="" />
                : <div className="row-thumb" aria-hidden>{item.category.slice(0, 1)}</div>}
              <div className="row-main">
                <div className="row-top"><h3>{item.title}</h3></div>
                <span className={`m-pill ${pend ? "on" : ""}`}>
                  {item.status === "returned" ? "Returned" : pend ? `${pend} claim pending` : "No claims yet"}
                </span>
                <div className="row-meta"><ClockIcon size={13} /><span>{whenLabel(item.created_at)}</span></div>
                <div className="row-meta"><PinIcon size={13} /><span>{item.location}</span></div>
              </div>
            </Link>

            {claims.map((c) => {
              const match = secret && norm(c.answer) && (norm(c.answer).includes(norm(secret)) || norm(secret).includes(norm(c.answer)));
              return (
                <div className="m-claim" key={c.id}>
                  <div className="m-who">
                    <span className="m-av" style={{ background: c.profiles?.avatar_color }}>{c.profiles?.avatar_emoji ?? "🙂"}</span>
                    <b>@{c.profiles?.username ?? "student"}</b><BadgeCheck size={14} />
                    <small>{ago(c.created_at)}</small>
                  </div>
                  <div className="m-box">
                    <span className="m-lbl">Their answer</span>
                    <div className="m-ans">“{c.answer}”</div>
                    <span className="m-lbl">Your secret key</span>
                    <p>Your answer: “{secret || "…"}”</p>
                  </div>
                  {c.status === "pending" && (
                    <>
                      <p className={`m-match ${match ? "yes" : ""}`}><CheckIcon size={14} /> {match ? "High probability match" : "Doesn't clearly match your answer"}</p>
                      <div className="m-actions">
                        <button className="m-reject" onClick={() => decide(c.id, "rejected")}>Reject</button>
                        <button className="pbtn" onClick={() => decide(c.id, "approved")}><CheckIcon size={16} /> Approve handover</button>
                      </div>
                    </>
                  )}
                  {c.status === "approved" && <p className="m-match yes"><CheckIcon size={14} /> Approved. <Link href={`/chat/${c.id}`}>Open chat</Link></p>}
                  {c.status === "rejected" && <p className="m-match">Rejected</p>}
                </div>
              );
            })}

            <div className="m-foot">
              {item.status === "open" && <button onClick={() => markReturned(item.id)}>Mark returned</button>}
              <button className="del" onClick={() => remove(item.id)}>Delete</button>
            </div>
          </article>
        );
      })}

      <div className="m-protocol">
        <h4><InfoIcon size={16} /> Campus safety protocol</h4>
        <p>Always check a unique detail, such as a sticker or serial number, before handing an item over, and meet at an official campus post or security checkpoint.</p>
      </div>
      <p className="p-hint" style={{ textAlign: "center" }}><ShieldCheck size={14} /> Answers are only visible to you.</p>
    </div>
  );
}
