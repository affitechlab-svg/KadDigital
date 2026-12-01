import { createServerClient, type CookieOptionsWithName } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

interface KukiTulis {
  name: string;
  value: string;
  options?: CookieOptionsWithName;
}

/**
 * /admin/*       -> perlu sesi + profil admin; tiada sesi -> /admin/masuk, bukan admin -> 404
 * /admin/masuk   -> awam
 * Halaman tetamu (/u), galeri (/g), slaid (/s), kad (/kad) disemak oleh token/PIN sendiri.
 */
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(kukiSenarai: KukiTulis[]) {
          for (const { name, value } of kukiSenarai) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of kukiSenarai) response.cookies.set(name, value, options);
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  if (pathname === "/admin/masuk") return response;

  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/masuk";
    url.search = "";
    return NextResponse.redirect(url);
  }

  const { data: profil } = await supabase.from("profil").select("peranan").eq("id", user.id).maybeSingle();
  if (profil?.peranan !== "admin") {
    return NextResponse.rewrite(new URL("/laluan-tidak-wujud", request.url));
  }
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
