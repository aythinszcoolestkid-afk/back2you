"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { randomAvatar } from "@/lib/avatar";
import { useUser } from "@/components/useUser";
import { ArrowRight, AtIcon, BadgeCheck, ChevronRight, RefreshIcon, ShieldCheck } from "@/components/Icons";

export default function WelcomePage() {
  const { user, profile, loading } = useUser();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState<ReturnType<typeof randomAvatar> | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { setAvatar(randomAvatar()); }, []);
  useEffect(() => { if (profile) router.replace("/"); }, [profile, router]);

  const valid = /^[a-z0-9_]{3,20}$/.test(username);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !avatar) return;
    if (!valid) { setErr("Use 3 to 20 letters, numbers or underscores."); return; }
    setBusy(true); setErr("");
    const { error } = await supabase.from("profiles").insert({ id: user.id, username, ...avatar });
    setBusy(false);
    if (error) {
      setErr(error.code === "23505" ? "That username is taken. Try another." : "Could not save your username. Try again.");
      return;
    }
    router.replace("/");
  }

  if (loading || !avatar) return <div className="a-screen"><p className="a-sub" style={{ textAlign: "center" }}>Loading…</p></div>;

  return (
    <div className="a-screen">
      <div className="a-step">
        <span className="a-brandtxt"><ChevronRight size={12} /> Back2You</span>
        <span className="a-steppill">Step 2 of 2</span>
      </div>

      <div className="a-h">
        <h1 className="a-title">Pick a username</h1>
        <p className="a-sub">This is how other students will see you when posting or claiming items.</p>
      </div>

      <div className="a-avatar-box">
        <div className="a-avatar" aria-hidden>
          {avatar.avatar_emoji}
          <span className="tick"><BadgeCheck size={14} /></span>
        </div>
        <button type="button" className="a-shuffle" onClick={() => setAvatar(randomAvatar())}>
          <RefreshIcon size={12} /> Shuffle avatar
        </button>
      </div>

      <form onSubmit={submit}>
        <div className="a-field" style={{ paddingTop: 16 }}>
          <label className="a-label" htmlFor="u">Username</label>
          <div className="a-wrap">
            <AtIcon size={17} />
            <input id="u" className="a-input with-icon with-end" value={username} maxLength={20} autoComplete="off"
              autoCapitalize="none" placeholder="e.g. tunde_k"
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))} />
            {valid && <span className="a-end"><BadgeCheck size={17} /></span>}
          </div>
          <div className={`a-hint ${err ? "err" : ""}`}>
            <span>{err || "Letters, numbers, and underscores only"}</span>
            <span>{username.length}/20</span>
          </div>
        </div>

        <div className="a-panel">
          <ShieldCheck size={16} />
          <div>
            <strong>Privacy protection</strong>
            <span>Your email stays private. Other students only see your username and avatar.</span>
          </div>
        </div>

        <button className="a-btn" style={{ marginTop: 32 }} disabled={busy || !valid}>
          {busy ? "Saving…" : <>Continue to campus items <ArrowRight size={13} /></>}
        </button>
      </form>
    </div>
  );
}
