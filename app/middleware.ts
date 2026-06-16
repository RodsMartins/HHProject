import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (
    pathname.startsWith("/admin/login") ||
    pathname.startsWith("/admin/api/login")
  ) {
    return NextResponse.next();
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
  return NextResponse.next();
}

export const config = {
  // Exclure /admin/api/audio : les routes traversées par le middleware voient
  // leur corps de requête tronqué à 10 Mo, ce qui casse l'upload audio (gros
  // fichiers). L'auth de cette route est vérifiée dans son handler (getSession).
  matcher: ["/admin", "/admin/((?!api/audio).*)"],
};
