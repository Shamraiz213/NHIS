import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return res;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll(values) {
        values.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        values.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  if (req.nextUrl.pathname.startsWith("/dashboard") && !user) {
    const destination = req.nextUrl.clone();
    destination.pathname = "/login";
    return NextResponse.redirect(destination);
  }
  return res;
}

export const config = { matcher: ["/dashboard/:path*"] };
