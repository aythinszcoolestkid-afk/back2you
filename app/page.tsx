"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { CATEGORIES, type Item } from "@/lib/types";
import { useUser } from "@/components/useUser";
import { whenLabel, isToday } from "@/lib/time";
import { ArchiveIcon, BadgeCheck, ClockIcon, PinIcon, SearchIcon, ShieldCheck } from "@/components/Icons";

export default function HomePage() {
  const { user, profile, loading } = useUser();
  const [items, setItems] = useState<Item[]>([]);
  const [fetching, setFetching] = useState(true);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");

  const load = useCallback(async () => {
    if (!user) return;
    setErr("");
    const { data, error } = await supabase.from("items").select("*").eq("status", "open").order("created_at", { ascending: false });
    if (error) setErr("Could not load items. Check your connection and tap Refresh.");
    else setItems(data as unknown as Item[]);
    setFetching(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items.filter((i) =>
      (!cat || i.category === cat) &&
      (!s || `${i.title} ${i.description ?? ""} ${i.brand ?? ""} ${i.color ?? ""} ${i.location} ${i.category}`.toLowerCase().includes(s)));
  }, [items, q, cat]);

  const today = items.filter((i) => isToday(i.created_at)).length;

  if (loading || !profile) return <p className="empty">Loading…</p>;

  return (
    <div className="app-page">
      <div className="h-search">
        <SearchIcon size={18} />
        <input aria-label="Search found items" placeholder="Search found items on campus..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="chips" role="tablist" aria-label="Categories">
        {["All", ...CATEGORIES].map((c) => (
          <button key={c} className={`chip ${(c === "All" ? "" : c) === cat ? "on" : ""}`} onClick={() => setCat(c === "All" ? "" : c)}>{c}</button>
        ))}
      </div>

      {err && <p className="note-err">{err}</p>}

      {fetching ? (
        <p className="empty">Loading items…</p>
      ) : items.length === 0 ? (
        <div className="empty-card">
          <div className="empty-ic"><ArchiveIcon size={22} /></div>
          <p>Nothing posted yet. Found something? Post it.</p>
          <Link href="/post" className="pbtn">Post a found item</Link>
        </div>
      ) : (
        <>
          <div className="h-banner">
            <span className="l"><BadgeCheck size={18} />
              {today > 0 ? `${today} ${today === 1 ? "item" : "items"} reported found today` : "No new items reported today"}
            </span>
            <button onClick={load}>Refresh</button>
          </div>
          <div className="rows">
            {shown.length === 0 && <p className="empty">No matching items. Try another word.</p>}
            {shown.map((i) => (
              <Link key={i.id} href={`/item/${i.id}`} className="row-item">
                {i.photo_url
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img className="row-thumb" src={i.photo_url} alt="" />
                  : <div className="row-thumb" aria-hidden>{i.category.slice(0, 1)}</div>}
                <div className="row-main">
                  <div className="row-top"><h3>{i.title}</h3><span className="row-st">Open</span></div>
                  <div className="row-meta"><PinIcon size={13} /><span>{i.location}</span></div>
                  <div className="row-meta"><ClockIcon size={13} /><span>{whenLabel(i.created_at)}</span></div>
                </div>
              </Link>
            ))}
          </div>
          <div className="h-cta">
            <h4><ShieldCheck size={18} /> Found something on campus?</h4>
            <p>Help a coursemate get their belongings back. Post it with a question only the owner can answer, then chat to hand it over.</p>
            <Link href="/post">Hand in or list item →</Link>
          </div>
        </>
      )}
    </div>
  );
}
