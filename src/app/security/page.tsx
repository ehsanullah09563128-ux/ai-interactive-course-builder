"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { useAppContext } from "@/components/providers";

export default function SecurityPage() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [secret, setSecret] = useState("");
  const [uri, setUri] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { setUser } = useAppContext();
  const router = useRouter();
  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/mfa", { cache: "no-store" }).then(async r => {
      const body = await r.json();
      if (!r.ok) throw new Error(body.error);
      if (!cancelled) setEnabled(body.enabled);
    }).catch(e => { if (!cancelled) setError(e.message || "Unable to load security settings."); });
    return () => { cancelled = true; };
  }, []);
  async function submit(action: "start" | "confirm" | "disable") {
    setError(""); setBusy(true);
    try {
      const response = await fetch("/api/auth/mfa", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, password, ...(code ? { code } : {}) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      if (data.signedOut) { setUser(null); router.push("/?mfa=changed"); router.refresh(); return; }
      setSecret(data.secret); setUri(data.uri);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to update security settings."); }
    finally { setBusy(false); }
  }
  return <><Navbar /><main className="mx-auto max-w-xl space-y-5 p-6"><h1 className="text-2xl font-bold">Account security</h1><p>Authenticator-app MFA is {enabled === null ? "loading" : enabled ? "enabled" : "not enabled"}. Changing MFA signs out all sessions; after enabling, wait for a new code before signing in.</p>
    <p className="text-sm">Use an authenticator app that supports time-based codes. Keep the setup key private. If you lose your authenticator, contact your administrator.</p>
    {error && <p role="alert" className="text-red-700">{error}</p>}
    {enabled !== null && <div className="space-y-4"><div><label htmlFor="mfa-password" className="block font-semibold">Current password</label><input id="mfa-password" type="password" autoComplete="current-password" className="w-full rounded border p-2" value={password} onChange={e => setPassword(e.target.value)} /></div>
    {secret && <div className="rounded border p-4"><p>Enter this key manually in your authenticator:</p><code className="break-all select-all">{secret}</code><p className="mt-2 text-sm"><a href={uri} className="underline">Open authenticator app</a></p><p className="text-sm">The key expires in ten minutes until confirmed.</p></div>}
    {(secret || enabled) && <div><label htmlFor="mfa-code" className="block font-semibold">Six-digit authenticator code</label><input id="mfa-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="w-full rounded border p-2" value={code} onChange={e => setCode(e.target.value)} /></div>}
    <button type="button" disabled={busy || !password || ((!!secret || enabled) && !/^\d{6}$/.test(code))} onClick={() => void submit(enabled ? "disable" : secret ? "confirm" : "start")} className="rounded bg-indigo-700 px-4 py-2 text-white disabled:opacity-50">{enabled ? "Disable MFA" : secret ? "Confirm MFA" : "Set up MFA"}</button></div>}
  </main></>;
}
