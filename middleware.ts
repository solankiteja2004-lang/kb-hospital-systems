import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Redirect root "/" when onboarding is completed
  if (pathname === "/") {
    const isExplicitHome = request.nextUrl.searchParams.get("home") === "true";
    const onboardingCompleted = request.cookies.get("onboarding_completed")?.value;
    const userId = request.cookies.get("onboarding_user_id")?.value;

    if (onboardingCompleted === "true" && userId && !isExplicitHome) {
      const userPortalUrl = new URL(`/patients/${userId}/history`, request.url);
      return NextResponse.redirect(userPortalUrl);
    }
  }

  // 2. Redirect /patients/[userId]/dashboard to /patients/[userId]/history
  if (pathname.includes("/patients/") && pathname.endsWith("/dashboard")) {
    const segments = pathname.split("/");
    const userId = segments[2] || "usr_guest";
    const historyUrl = new URL(`/patients/${userId}/history`, request.url);
    return NextResponse.redirect(historyUrl);
  }

  // 3. Strict RBAC: Protect all /admin routes except /admin/login
  if (pathname.startsWith("/admin") && !pathname.startsWith("/admin/login")) {
    const adminSession = request.cookies.get("admin_session")?.value;

    if (adminSession !== "authenticated") {
      // Direct unauthenticated visitors to Admin Login
      const loginUrl = new URL("/admin/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/admin/:path*", "/patients/:path*/dashboard"],
};
