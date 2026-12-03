import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Workspace from "./workspace";

export default async function Dashboard() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await sb.from("profiles")
    .select("full_name,role,status")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.status !== "active") {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f5f8f6] p-6">
        <section className="w-full max-w-lg rounded-2xl border bg-white p-8 text-center shadow-sm">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-amber-50 text-amber-700">!</div>
          <h1 className="mt-4 text-2xl font-bold">Account awaiting approval</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Your account is registered as {profile?.role ?? "pending"}. An administrator must approve and assign the correct portal role before access is granted.
          </p>
          <form action="/auth/signout" method="post" className="mt-6">
            <button className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-slate-50">Sign out</button>
          </form>
        </section>
      </main>
    );
  }

  return <Workspace profile={profile} userEmail={user.email ?? ""} />;
}
