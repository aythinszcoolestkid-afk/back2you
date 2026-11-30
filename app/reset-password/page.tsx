"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { LockIcon } from "@/components/Icons";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<{ text: string; err: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { if (data.session) setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) { setMsg({ text: error.message, err: true }); return; }
    setMsg({ text: "Password updated. Taking you in…", err: false });
    setTimeout(() => router.replace("/"), 1200);
  }

  return (
    <div className="a-screen">
      <div className="a-head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="a-logo" src="/logo-full.svg" alt="Back2You" />
        <h1 className="a-title">Set a new password</h1>
        <p className="a-sub">Choose something you haven&apos;t used before.</p>
      </div>
      {!ready ? (
        <p className="a-err">Open this page from the link in your reset email.</p>
      ) : (
        <form className="a-form" onSubmit={submit}>
          <div className="a-field">
            <label className="a-label" htmlFor="np">New password</label>
            <div className="a-wrap">
              <LockIcon size={16} />
              <input id="np" className="a-input with-icon" type="password" required minLength={8}
                autoComplete="new-password" placeholder="At least 8 characters"
                value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          </div>
          {msg && <p className={msg.err ? "a-err" : "a-ok"}>{msg.text}</p>}
          <button className="a-btn" disabled={busy}>{busy ? "Saving…" : "Update password"}</button>
        </form>
      )}
    </div>
  );
}
