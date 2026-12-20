"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi, ApiError } from "@/lib/api/client";

export function AuthForm({ initialMode = "login" }: { initialMode?: "login" | "register" }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      if (mode === "login") await authApi.login(email, password);
      else await authApi.register(email, password, displayName);
      router.replace("/dashboard");
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Unable to connect to the API.");
    } finally { setBusy(false); }
  }

  return <div className="auth-card">
    <div className="auth-brand"><span className="brand-mark" aria-hidden="true"><span /><span /><span /><span /><span /></span><strong>creator.lk</strong></div>
    <p className="eyebrow">Sinhala caption studio</p>
    <h1>{mode === "login" ? "Welcome back" : "Create your workspace"}</h1>
    <p className="auth-muted">{mode === "login" ? "Sign in to continue to your projects." : "Start creating accurate captions for your media."}</p>
    <form onSubmit={submit} className="auth-form">
      {mode === "register" && <label className="field"><span>Display name</span><input required value={displayName} onChange={(event) => setDisplayName(event.target.value)} /></label>}
      <label className="field"><span>Email</span><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      <label className="field"><span>Password</span><input required minLength={mode === "register" ? 12 : 1} type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-primary auth-submit" disabled={busy} type="submit">{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button>
    </form>
    <button className="auth-switch" type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? "Need an account? Create one" : "Already have an account? Sign in"}</button>
  </div>;
}
