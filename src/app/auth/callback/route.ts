import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const requestedRole = searchParams.get("role");
  const allowedRoles = ["super_admin", "teacher", "parent", "printer"];

  if (!code || !requestedRole || !allowedRoles.includes(requestedRole)) {
    return NextResponse.redirect(new URL("/login?error=signin", origin));
  }

  const supabase = await createClient();
  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
  if (exchangeError) return NextResponse.redirect(new URL("/login?error=signin", origin));

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/login?error=signin", origin));

  const { data: profile } = await supabase
    .from("profiles")
    .select("role,status")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) return NextResponse.redirect(new URL("/login?error=role", origin));
  const roleMatches = profile.role === requestedRole ||
    (requestedRole === "teacher" && profile.role === "teacher_pending");

  if (!roleMatches) {
    await supabase.auth.signOut();
    return NextResponse.redirect(new URL("/login?error=role", origin));
  }

  return NextResponse.redirect(new URL("/dashboard", origin));
}
