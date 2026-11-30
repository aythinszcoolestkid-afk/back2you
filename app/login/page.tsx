"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ArrowRight, AtIcon, BadgeCheck, CapIcon, InfoIcon, LockIcon } from "@/components/Icons";

type Msg = { text: string; err: boolean } | null;

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const [busy, setBusy] = useState(false);

  function switchMode(m: "in" | "up") { setMode(m); setMsg(null); setShow(false); }

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setMsg({ text: error.message, err: true });
    else router.replace("/");
  }

  async function signUp(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const { error } = await supabase.auth.signUp({ email: email.trim(), password });
    setBusy(false);
    setMsg(error
      ? { text: error.message, err: true }
      : { text: "Check your inbox and tap the confirmation link, then sign in.", err: false });
  }

  async function forgot() {
    if (!email.trim()) { setMsg({ text: "Type your email above first, then tap Forgot?", err: true }); return; }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setMsg(error
      ? { text: error.message, err: true }
      : { text: "If that email has an account, a reset link is on its way.", err: false });
  }

  const feedback = msg && <p className={msg.err ? "a-err" : "a-ok"}>{msg.text}</p>;

  if (mode === "up") {
    return (
      <div className="a-screen">
        <div className="a-head">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="a-logo" src="/logo-full.svg" alt="Back2You" />
          <h1 className="a-title">Create an account</h1>
          <p className="a-sub small">A confirmation link will be emailed to you. Use an email you can open.</p>
        </div>

        <form className="a-card" onSubmit={signUp}>
          <div className="a-form" style={{ paddingTop: 0 }}>
            <div className="a-field">
              <div className="a-label-row"><span className="a-label">Institution</span></div>
              <div className="a-static">
                <span>Federal University of Technology Akure (FUTA)</span>
                <CapIcon size={18} />
              </div>
            </div>
            <div className="a-field">
              <label className="a-label" htmlFor="su-email">Email</label>
              <input id="su-email" className="a-input" type="email" required autoComplete="email"
                placeholder="e.g gbadebo@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="a-field">
              <label className="a-label" htmlFor="su-pw">Create password</label>
              <div className="a-wrap">
                <input id="su-pw" className="a-input with-end" type={show ? "text" : "password"} required minLength={8}
                  autoComplete="new-password" placeholder="At least 8 characters"
                  value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" className="a-link a-show" onClick={() => setShow(!show)}
                  aria-label={show ? "Hide password" : "Show password"}>{show ? "Hide" : "Show"}</button>
              </div>
            </div>
            {feedback}
            <button className="a-btn" disabled={busy}>{busy ? "Please wait…" : "Continue"}</button>
            <p className="a-terms">By signing up, you agree to Back2You&apos;s campus security rules &amp; property recovery guidelines.</p>
          </div>
        </form>

        <p className="a-signin">Already registered? <button type="button" onClick={() => switchMode("in")}>Sign in</button></p>
      </div>
    );
  }

  return (
    <div className="a-screen">
      <div className="a-head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="a-logo" src="/logo-full.svg" alt="Back2You" />
        <span className="a-pill"><BadgeCheck size={14} /> Campus Lost &amp; Found</span>
        <h1 className="a-title">Welcome back</h1>
        <p className="a-sub">Sign in with your email</p>
      </div>

      <form className="a-form" onSubmit={signIn}>
        <div className="a-field">
          <label className="a-label" htmlFor="email">Email</label>
          <div className="a-wrap">
            <AtIcon />
            <input id="email" className="a-input with-icon" type="email" required autoComplete="email"
              placeholder="e.g gbadebo@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
        </div>
        <div className="a-field">
          <div className="a-label-row">
            <label className="a-label" htmlFor="pw">Password</label>
            <button type="button" className="a-link" onClick={forgot}>Forgot?</button>
          </div>
          <div className="a-wrap">
            <LockIcon size={16} />
            <input id="pw" className="a-input with-icon with-end" type={show ? "text" : "password"} required minLength={8}
              autoComplete="current-password" placeholder="••••••••"
              value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="a-link a-show" onClick={() => setShow(!show)}
              aria-label={show ? "Hide password" : "Show password"}>{show ? "Hide" : "Show"}</button>
          </div>
        </div>
        <div className="a-banner">
          <InfoIcon size={15} />
          <span>Never share your password. Back2You will never ask you for it.</span>
        </div>
        {feedback}
        <button className="a-btn" disabled={busy}>{busy ? "Please wait…" : <>Sign in <ArrowRight size={14} /></>}</button>
      </form>

      <div className="a-foot">
        <span>New here? <button type="button" className="a-link" onClick={() => switchMode("up")}>Create an account</button></span>
        <small><CapIcon size={15} /> Your email is never shown to other students</small>
      </div>
    </div>
  );
}
