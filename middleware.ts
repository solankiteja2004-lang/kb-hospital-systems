import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const adminSession = request.cookies.get("admin_session")?.value;

  // 1. Role-Based Routing on Root "/": Admins -> "/admin", Users -> "/"
  if (pathname === "/") {
    const isExplicitHome = request.nextUrl.searchParams.get("home") === "true";

    // If authenticated as Admin, automatically route to Admin Panel "/admin"
    if (adminSession === "authenticated" && !isExplicitHome) {
      const adminUrl = new URL("/admin", request.url);
      return NextResponse.redirect(adminUrl);
    }
  }

  // 2. Role-Based Access Control (RBAC): Protect all /admin routes except /admin/login
  if (pathname.startsWith("/admin") && !pathname.startsWith("/admin/login")) {
    if (adminSession !== "authenticated") {
      const loginUrl = new URL("/admin/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 3. Prevent authenticated admins from being stuck on /admin/login
  if (pathname === "/admin/login" && adminSession === "authenticated") {
    const adminUrl = new URL("/admin", request.url);
    return NextResponse.redirect(adminUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/admin/:path*"],
};
