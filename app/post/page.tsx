"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { CATEGORIES, KEPT_AT } from "@/lib/types";
import { useUser } from "@/components/useUser";
import { BuildingIcon, CameraIcon, ChevronDown, CloseIcon, HeartIcon, ImageIcon, LockIcon, NavIcon, PlusSquare, SendIcon, ShieldOutline } from "@/components/Icons";

/** Shrinks big phone photos to ~1280px so uploads are fast. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((res, rej) =>
      canvas.toBlob((b) => (b ? res(b) : rej(new Error("resize failed"))), "image/jpeg", 0.82));
  } catch {
    return file;
  }
}

export default function PostPage() {
  const { user, profile, loading } = useUser();
  const router = useRouter();
  const camRef = useRef<HTMLInputElement>(null);
  const galRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [brand, setBrand] = useState("");
  const [color, setColor] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [keptAt, setKeptAt] = useState<string>(KEPT_AT[0]);
  const [question, setQuestion] = useState("");
  const [secret, setSecret] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f); setPreview(URL.createObjectURL(f));
    e.target.value = "";
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setBusy(true); setErr("");

    let photo_url: string | null = null;
    if (file) {
      const blob = await shrink(file);
      const path = `${user.id}/${Date.now()}.jpg`;
      const up = await supabase.storage.from("item-photos").upload(path, blob, { contentType: blob.type || "image/jpeg" });
      if (up.error) { setErr("Photo upload failed. Try again or post without a photo."); setBusy(false); return; }
      photo_url = supabase.storage.from("item-photos").getPublicUrl(path).data.publicUrl;
    }

    const { data: item, error } = await supabase.from("items").insert({
      title: title.trim(), category, description: description.trim() || null,
      brand: brand.trim() || null, color: color.trim() || null,
      location: location.trim(), kept_at: keptAt, question: question.trim(), photo_url,
    }).select("id").single();
    if (error || !item) { setErr("Could not post the item. Check the fields and try again."); setBusy(false); return; }

    const { error: e2 } = await supabase.from("item_secrets").insert({ item_id: item.id, answer: secret.trim() });
    if (e2) {
      await supabase.from("items").delete().eq("id", item.id);
      setErr("Could not save your secret answer. Nothing was posted. Try again.");
      setBusy(false);
      return;
    }
    setBusy(false);
    router.push("/mine");
  }

  if (loading || !profile) return <p className="empty">Loading…</p>;

  return (
    <form className="app-page" onSubmit={submit}>
      <h1 className="page-title"><PlusSquare size={22} /> Post found item</h1>

      <section className="p-card">
        <div className="p-head"><h2>About the item</h2><span>Step 1 of 3</span></div>
        <span className="a-label">Photos</span>
        <div className="p-photo-btns">
          <button type="button" onClick={() => camRef.current?.click()}><CameraIcon size={18} /> Take photo</button>
          <button type="button" onClick={() => galRef.current?.click()}><ImageIcon size={18} /> From gallery</button>
        </div>
        <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={onPick} />
        <input ref={galRef} type="file" accept="image/*" hidden onChange={onPick} />
        {preview && (
          <div className="p-thumb">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="Your photo" />
            <button type="button" aria-label="Remove photo" onClick={() => { setFile(null); setPreview(null); }}><CloseIcon size={12} /></button>
          </div>
        )}
        <p className="p-hint">Don&apos;t show ID numbers or card details in the photo.</p>

        <label className="a-label" htmlFor="t">Item title</label>
        <input id="t" className="a-input" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Casio fx-991EX Scientific Calculator" />

        <label className="a-label" htmlFor="c">Category</label>
        <div className="a-wrap">
          <select id="c" className="a-input p-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <span className="p-chev"><ChevronDown size={18} /></span>
        </div>

        <div className="p-two">
          <div><label className="a-label" htmlFor="b">Brand (optional)</label>
            <input id="b" className="a-input" value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="e.g. Samsung" /></div>
          <div><label className="a-label" htmlFor="co">Colour (optional)</label>
            <input id="co" className="a-input" value={color} onChange={(e) => setColor(e.target.value)} placeholder="e.g. Black" /></div>
        </div>

        <label className="a-label" htmlFor="d">Description</label>
        <textarea id="d" className="a-input p-area" rows={3} value={description} onChange={(e) => setDescription(e.target.value)}
          placeholder="What it looks like and its condition. Don't mention the secret detail." />
      </section>

      <section className="p-card">
        <div className="p-head"><h2>Where and when</h2><span>Step 2 of 3</span></div>
        <label className="a-label" htmlFor="l">Location found on campus</label>
        <div className="a-wrap"><NavIcon size={16} />
          <input id="l" className="a-input with-icon" required value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Faculty of Science, LT 204 desk" /></div>

        <label className="a-label" htmlFor="k">Where is the item right now?</label>
        <div className="a-wrap"><BuildingIcon size={16} />
          <select id="k" className="a-input with-icon p-select" value={keptAt} onChange={(e) => setKeptAt(e.target.value)}>
            {KEPT_AT.map((c) => <option key={c}>{c}</option>)}
          </select>
          <span className="p-chev"><ChevronDown size={18} /></span></div>
        <p className="p-hint">The date and time are logged automatically.</p>
      </section>

      <section className="p-card">
        <div className="p-head"><h2><ShieldOutline size={18} /> Verify the owner</h2><span>Step 3 of 3</span></div>
        <label className="a-label" htmlFor="q">Secret question only the owner knows</label>
        <input id="q" className="a-input" required value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="e.g. What is written with blue marker inside the cover?" />
        <label className="a-label" htmlFor="s">Correct answer</label>
        <input id="s" className="a-input" required value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="e.g. CHM 101 Group 4" />
        <div className="p-lock"><span><LockIcon size={16} /></span>
          <div><b>Only you can see this answer</b><small>Helps prevent fraudulent handovers</small></div></div>
      </section>

      <p className="p-thanks"><HeartIcon size={20} /> Thank you for being a reliable classmate! You are helping build a safe campus.</p>
      {err && <p className="note-err">{err}</p>}
      <button className="pbtn" disabled={busy}>{busy ? "Posting…" : <><SendIcon size={16} /> Post item</>}</button>
    </form>
  );
}
