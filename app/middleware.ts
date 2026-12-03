import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // Forward the path so the admin layout can skip its requireSession() guard on the login page
  // (the layout wraps /admin/login too, and guarding it would cause a redirect loop).
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-pathname", pathname);
  const pass = () => NextResponse.next({ request: { headers: requestHeaders } });

  if (
    pathname.startsWith("/admin/login") ||
    pathname.startsWith("/admin/api/login")
  ) {
    return pass();
  }
  if (pathname.startsWith("/admin")) {
    const cookie = req.cookies.get("hh_admin")?.value;
    if (!cookie) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
  }
  return pass();
}

export const config = {
  // Exclure /admin/api/audio : les routes traversées par le middleware voient
  // leur corps de requête tronqué à 10 Mo, ce qui casse l'upload audio (gros
  // fichiers). L'auth de cette route est vérifiée dans son handler (getSession).
  matcher: ["/admin", "/admin/((?!api/audio).*)"],
};
