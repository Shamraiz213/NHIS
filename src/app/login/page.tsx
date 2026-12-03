"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const roles = [
  { id: "super_admin", title: "Admin", detail: "Manage the school and approve accounts", icon: "⚙" },
  { id: "teacher", title: "Teacher", detail: "Classes, attendance and student reports", icon: "▤" },
  { id: "parent", title: "Parent", detail: "Your child's fees and progress", icon: "⌂" },
  { id: "printer", title: "Printer", detail: "View and process the print queue", icon: "▣" },
] as const;

function LoginContent() {
  const [role, setRole] = useState<(typeof roles)[number]["id"] | "">("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const params = useSearchParams();

  async function signIn() {
    if (!role || busy) return;
    setBusy(true);
    setError("");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?role=${role}` },
    });
    if (error) {
      setError(error.message);
      setBusy(false);
    }
  }

  const callbackError = params.get("error");
  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-900/5 sm:p-9">
        <a className="text-sm font-semibold text-emerald-800 hover:underline" href="/">← NHIS Home</a>
        <div className="mt-7 grid h-12 w-12 place-items-center rounded-xl bg-emerald-800 text-xl font-black text-white">N</div>
        <h1 className="mt-5 text-3xl font-bold tracking-tight">Welcome to NHIS</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">First select your portal. Then continue with your school-approved Google account.</p>
        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {roles.map((item) => (
            <button key={item.id} type="button" onClick={() => { setRole(item.id); setError(""); }}
              aria-pressed={role === item.id}
              className={`rounded-2xl border p-4 text-left transition hover:border-emerald-600 hover:bg-emerald-50/50 ${role === item.id ? "border-emerald-700 bg-emerald-50 ring-2 ring-emerald-700/15" : "border-slate-200 bg-white"}`}>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-lg text-emerald-900">{item.icon}</span>
              <span className="mt-3 block font-bold">{item.title}</span>
              <span className="mt-1 block text-xs leading-5 text-slate-500">{item.detail}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={signIn} disabled={!role || busy}
          className="mt-6 w-full rounded-xl bg-emerald-800 px-4 py-3.5 font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-40">
          {busy ? "Connecting to Google…" : `Continue as ${roles.find((item) => item.id === role)?.title ?? "selected role"} with Google`}
        </button>
        {(error || callbackError) && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error || (callbackError === "role" ? "This Google account is not approved for the selected portal. Choose the correct role or contact the school administrator." : "Sign-in could not be completed. Please try again.")}</p>}
        <p className="mt-4 text-center text-xs leading-5 text-slate-500">Your selected portal does not grant permissions. NHIS checks your approved role after sign-in. New staff accounts require administrator approval.</p>
      </section>
    </main>
  );
}

export default function Login() {
  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center text-sm text-slate-600">Loading sign-in…</main>}>
      <LoginContent />
    </Suspense>
  );
}
